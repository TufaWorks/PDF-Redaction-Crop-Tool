import java.awt.image.BufferedImage;
import java.nio.file.*;
import java.util.*;
import java.util.regex.*;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.graphics.image.LosslessFactory;
import org.apache.pdfbox.rendering.PDFRenderer;

public class PdfRedact {
    static double amount(String s, double extent) {
        Matcher m = Pattern.compile("(\\d+(?:\\.\\d+)?|\\.\\d+)(in|cm|mm|pt|%)").matcher(s.toLowerCase(Locale.ROOT));
        if (!m.matches()) throw new IllegalArgumentException("Invalid measurement: " + s);
        double n = Double.parseDouble(m.group(1));
        String u = m.group(2);
        return n * (u.equals("in") ? 72 : u.equals("cm") ? 72/2.54 : u.equals("mm") ? 72/25.4 : u.equals("%") ? extent/100 : 1);
    }
    static BitSet pages(String spec, int n) {
        BitSet b = new BitSet();
        for (String s : spec.toLowerCase(Locale.ROOT).split(",", -1)) {
            s = s.trim();
            if (s.equals("all")) b.set(1,n+1);
            else if (s.equals("odd") || s.equals("even")) {
                for (int i=s.equals("odd")?1:2;i<=n;i+=2) b.set(i);
            } else {
                if (!s.matches("\\d+(-\\d+)?")) throw new IllegalArgumentException("Invalid page selector: " + s);
                String[] r=s.split("-"); int a=Integer.parseInt(r[0]), z=Integer.parseInt(r[r.length-1]);
                if(a<1 || z<a || z>n) throw new IllegalArgumentException("Page range outside 1-"+n+": "+s);
                b.set(a,z+1);
            }
        }
        return b;
    }
    public static void main(String[] args) {
        try { run(args); } catch(Exception e) { System.err.println("Error: "+e.getMessage()); System.exit(1); }
    }
    static void run(String[] args) throws Exception {
        if(args.length==0 || Arrays.asList(args).contains("--help")) {
            System.out.println("Usage: pdfredact input.pdf output.pdf [--top 1in] [--bottom 70%] [--left 0pt] [--right 0pt] [--keep all] [--omit even] [--dpi 300] [--force]\nUnits: in, cm, mm, pt, %. Page selectors: all, odd, even, 1,3-5. Original page numbering. Image-only output."); return;
        }
        if(args.length<2) throw new IllegalArgumentException("Input and output required");
        Path in=Paths.get(args[0]).toRealPath(), out=Paths.get(args[1]).toAbsolutePath().normalize();
        Map<String,String> opts=new HashMap<>(); List<String> omit=new ArrayList<>(); boolean force=false;
        for(int i=2;i<args.length;i++) {
            String k=args[i]; if(k.equals("--force")){force=true;continue;}
            if(!Arrays.asList("--top","--bottom","--left","--right","--keep","--omit","--dpi").contains(k)||i+1==args.length) throw new IllegalArgumentException("Invalid option: "+k);
            String v=args[++i]; if(k.equals("--omit")) omit.add(v); else opts.put(k,v);
        }
        int dpi=Integer.parseInt(opts.getOrDefault("--dpi","300")); if(dpi<36||dpi>1200) throw new IllegalArgumentException("DPI must be 36–1200");
        if(in.equals(out)||(Files.exists(out)&&Files.isSameFile(in,out))) throw new IllegalArgumentException("Input and output must differ");
        if(Files.exists(out)&&!force) throw new IllegalArgumentException("Output exists; use --force");
        Path tmp=null; int count=0;
        try {
            try(PDDocument src=Loader.loadPDF(in.toFile()); PDDocument dst=new PDDocument()) {
                int n=src.getNumberOfPages(); BitSet selected=pages(opts.getOrDefault("--keep","all"),n);
                for(String s:omit) selected.andNot(pages(s,n));
                if(selected.isEmpty()) throw new IllegalArgumentException("No pages retained");
                PDFRenderer renderer=new PDFRenderer(src); double scale=dpi/72.0;
                for(int i=selected.nextSetBit(1);i>=0;i=selected.nextSetBit(i+1)) {
                    PDPage p=src.getPage(i-1); PDRectangle box=p.getCropBox();
                    if(p.getUserUnit()!=1f) throw new IllegalArgumentException("Unsupported nonstandard PDF UserUnit on page "+i);
                    boolean rotated=p.getRotation()%180!=0;
                    double w=rotated?box.getHeight():box.getWidth(), h=rotated?box.getWidth():box.getHeight();
                    int x0=(int)Math.ceil(amount(opts.getOrDefault("--left","0pt"),w)*scale), y0=(int)Math.ceil(amount(opts.getOrDefault("--top","0pt"),h)*scale);
                    int x1=(int)Math.floor((w-amount(opts.getOrDefault("--right","0pt"),w))*scale), y1=(int)Math.floor((h-amount(opts.getOrDefault("--bottom","0pt"),h))*scale);
                    if(x1<=x0||y1<=y0) throw new IllegalArgumentException("Empty crop on page "+i);
                    BufferedImage full=renderer.renderImageWithDPI(i-1,dpi);
                    x1=Math.min(x1,full.getWidth()); y1=Math.min(y1,full.getHeight());
                    if(x1<=x0||y1<=y0) throw new IllegalArgumentException("Empty rendered crop on page "+i);
                    int cw=x1-x0,ch=y1-y0;
                    BufferedImage clean=new BufferedImage(cw,ch,BufferedImage.TYPE_INT_RGB);
                    for(int y=0;y<ch;y++) clean.setRGB(0,y,cw,1,full.getRGB(x0,y+y0,cw,1,null,0,cw),0,cw);
                    full.flush();
                    PDPage q=new PDPage(new PDRectangle((float)(cw/scale),(float)(ch/scale))); dst.addPage(q);
                    try(PDPageContentStream cs=new PDPageContentStream(dst,q)) {cs.drawImage(LosslessFactory.createFromImage(dst,clean),0,0,q.getMediaBox().getWidth(),q.getMediaBox().getHeight());}
                    clean.flush(); count++;
                }
                tmp=Files.createTempFile(out.getParent(),".pdfredact-",".pdf"); dst.save(tmp.toFile());
            }
            if(force) Files.move(tmp,out,StandardCopyOption.REPLACE_EXISTING); else Files.move(tmp,out);
            System.out.println("Wrote "+count+" pages to "+out);
        } finally {if(tmp!=null) Files.deleteIfExists(tmp);}
    }
}
