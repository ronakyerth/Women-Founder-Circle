import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import MagneticButton from '../components/shared/MagneticButton';
import jsPDF from 'jspdf';

export default function ApplySuccess() {
  const location = useLocation();
  const state = location.state as { founderName?: string, amountPaid?: number, transactionId?: string } | null;
  
  const founderName = state?.founderName || 'Founder';
  const amountPaid = state?.amountPaid || 3999;
  const transactionId = state?.transactionId || `WFC_${Date.now()}`;

  // Simple "confetti" particles effect on load
  useEffect(() => {
    // We could add a full canvas confetti here, but a beautiful UI approach is cleaner
    window.scrollTo(0, 0);
  }, []);

  const downloadReceipt = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Women Founders Circle", 20, 30);
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("An initiative from BWP - Bangalore Women Power", 20, 40);
    
    doc.setLineWidth(0.5);
    doc.line(20, 45, 190, 45);

    doc.setFont("helvetica", "bold");
    doc.text("Payment Acknowledgement", 20, 60);

    doc.setFont("helvetica", "normal");
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 75);
    doc.text(`Founder Name: ${founderName}`, 20, 85);
    doc.text(`Transaction ID: ${transactionId}`, 20, 95);
    doc.text(`Amount Paid: Rs. ${amountPaid}`, 20, 105);
    doc.text(`Status: SUCCESS`, 20, 115);

    doc.line(20, 125, 190, 125);
    doc.setFontSize(10);
    doc.text("Welcome to the Circle. A Women Founder Representative will contact you", 20, 135);
    doc.text("in 48 business hours and update on the next steps.", 20, 142);

    doc.save(`WFC_Receipt_${transactionId}.pdf`);
  };

  return (
    <div className="min-h-screen bg-bg pt-32 pb-24 relative overflow-hidden flex flex-col items-center justify-center">
      {/* Decorative Gold Elements */}
      <motion.div 
        initial={{ scale: 0, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        transition={{ type: "spring", duration: 1, delay: 0.2 }}
        className="absolute top-1/4 left-1/4 w-32 h-32 bg-gold/20 rounded-full blur-3xl"
      />
      <motion.div 
        initial={{ scale: 0, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        transition={{ type: "spring", duration: 1, delay: 0.4 }}
        className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-coral/10 rounded-full blur-3xl"
      />

      <div className="max-w-2xl mx-auto px-6 text-center relative z-10">
        <motion.div
           initial={{ y: 20, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
             <svg className="w-10 h-10 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
             </svg>
          </div>
          
          <h1 className="font-serif text-5xl md:text-6xl text-primary mb-2 tracking-tight">Welcome to the Circle, <br/> {founderName}.</h1>
          <p className="text-gold font-medium uppercase tracking-widest text-sm mb-2">You're Founding Member #021</p>
          <p className="text-charcoal font-medium text-lg mb-12">Amount Paid: ₹{amountPaid}</p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white p-8 rounded-[24px] border border-border shadow-sm mb-12 text-left"
        >
          <h3 className="font-serif text-2xl text-primary mb-6">What happens next:</h3>
          
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 shrink-0 bg-trust rounded-full flex items-center justify-center text-xl">📱</div>
              <div>
                <h4 className="font-medium text-charcoal mb-1">Check your WhatsApp</h4>
                <p className="text-sm text-muted">You've been added to your Zone's official group. Introduce yourself!</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="w-10 h-10 shrink-0 bg-trust rounded-full flex items-center justify-center text-xl">📧</div>
              <div>
                <h4 className="font-medium text-charcoal mb-1">Look for the Welcome Pack</h4>
                <p className="text-sm text-muted">An email with your workshop calendar and badge is on its way.</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="w-10 h-10 shrink-0 bg-trust rounded-full flex items-center justify-center text-xl">🤝</div>
              <div>
                <h4 className="font-medium text-charcoal mb-1">Onboarding Call</h4>
                <p className="text-sm text-muted">A Women Founder Representative will contact you in 48 business hours and update on the next steps.</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
           initial={{ y: 20, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
           className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4"
        >
          <button type="button" onClick={downloadReceipt} className="relative overflow-hidden rounded-full font-medium transition-all duration-300 w-full sm:w-auto text-sm px-6 h-12 bg-coral text-white hover:bg-gold hover:text-primary">
            Download Acknowledgement
          </button>
          <a href="https://wa.me/919767872516?text=Hi%20Swati%2C%20I%20have%20successfully%20paid%20and%20completed%20my%20Women%20Founders%20Circle%20membership%20application!" target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
            <MagneticButton variant="primary">Share to WhatsApp (Swati)</MagneticButton>
          </a>
          <Link to="/" className="w-full sm:w-auto">
            <MagneticButton variant="outline">Return to Home</MagneticButton>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
