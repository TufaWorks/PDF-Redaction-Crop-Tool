// Report dependency-loading errors instead of leaving a permanently inert interface.
const status=document.getElementById('status'), offline=document.getElementById('offline');
const timer=setTimeout(()=>{status.textContent='Application libraries are taking longer than expected. Check your connection or reload.';offline.textContent='Offline setup waiting for application';},30000);
import('./app.js').then(()=>clearTimeout(timer)).catch(error=>{clearTimeout(timer);console.error(error);status.textContent='Unable to load the PDF libraries. Reload after the complete application has been published.';offline.textContent='Offline setup unavailable';});
