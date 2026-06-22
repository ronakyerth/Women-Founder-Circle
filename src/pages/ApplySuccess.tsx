import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import MagneticButton from '../components/shared/MagneticButton';
import jsPDF from 'jspdf';

export default function ApplySuccess() {
  const location = useLocation();
  const state = location.state as { founderName?: string, businessName?: string, amountPaid?: number, transactionId?: string } | null;
  
  const founderName = state?.founderName || 'Founder';
  const businessName = state?.businessName || '';
  const amountPaid = state?.amountPaid || 4500;
  const transactionId = state?.transactionId || `WFC_${Date.now()}`;

  // Simple "confetti" particles effect on load
  useEffect(() => {
    // We could add a full canvas confetti here, but a beautiful UI approach is cleaner
    window.scrollTo(0, 0);
  }, []);

  const downloadReceipt = () => {
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

    // Header bar
    doc.setFillColor(61, 30, 92);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(201, 151, 58);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Women Founders Circle", 105, 18, { align: 'center' });
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "normal");
    doc.text("An initiative from BWP — Bangalore Women Power", 105, 28, { align: 'center' });
    doc.text("MEMBERSHIP PAYMENT RECEIPT", 105, 36, { align: 'center' });

    // Body
    doc.setTextColor(50, 50, 50);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Payment Acknowledgement", 20, 58);

    doc.setDrawColor(200, 200, 200);
    doc.line(20, 62, 190, 62);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    const rows = [
      ["Date", date],
      ["Founder Name", founderName],
      ["Business Name", businessName || "—"],
      ["Transaction ID", transactionId],
      ["Membership Type", "Annual Founder Pass"],
      ["Amount Paid", `Rs. ${amountPaid.toLocaleString('en-IN')}`],
      ["Payment Status", "SUCCESS"],
    ];
    let y = 74;
    rows.forEach(([label, val]) => {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(100, 100, 100);
      doc.text(label + ":", 20, y);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(30, 30, 30);
      doc.text(val, 80, y);
      y += 10;
    });

    // Green success badge
    doc.setFillColor(230, 244, 234);
    doc.roundedRect(20, y + 5, 80, 12, 3, 3, 'F');
    doc.setTextColor(46, 125, 50);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("✓  Payment Verified", 60, y + 13, { align: 'center' });

    // Footer note
    y += 30;
    doc.setDrawColor(200, 200, 200);
    doc.line(20, y, 190, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(130, 130, 130);
    doc.text("Welcome to the Circle! A WFC representative will contact you within 48 business hours.", 20, y + 10);
    doc.text("For any queries, WhatsApp Swati at +91 97678 72516.", 20, y + 18);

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
          <p className="text-gold font-medium uppercase tracking-widest text-sm mb-2">Membership Confirmed</p>
          <p className="text-charcoal font-medium text-lg mb-4">Amount Paid: ₹{amountPaid.toLocaleString('en-IN')}</p>
          <p className="text-sm text-muted mb-12">Transaction ID: <span className="font-mono text-charcoal">{transactionId}</span></p>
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
              <div className="w-10 h-10 shrink-0 bg-trust rounded-full flex items-center justify-center text-xl">📧</div>
              <div>
                <h4 className="font-medium text-charcoal mb-1">Check your email inbox</h4>
                <p className="text-sm text-muted">A payment confirmation email has been sent to you. <strong>Also check your spam/junk folder</strong> — it may land there.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-10 h-10 shrink-0 bg-trust rounded-full flex items-center justify-center text-xl">📱</div>
              <div>
                <h4 className="font-medium text-charcoal mb-1">WhatsApp Swati for any doubts</h4>
                <p className="text-sm text-muted">Reach out to <strong>Swati at +91 97678 72516</strong> on WhatsApp for any questions about your membership.</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="w-10 h-10 shrink-0 bg-trust rounded-full flex items-center justify-center text-xl">🤝</div>
              <div>
                <h4 className="font-medium text-charcoal mb-1">Onboarding Call</h4>
                <p className="text-sm text-muted">A Women Founder Representative will contact you within 48 business hours with your next steps.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-10 h-10 shrink-0 bg-trust rounded-full flex items-center justify-center text-xl">🏆</div>
              <div>
                <h4 className="font-medium text-charcoal mb-1">You're in the Circle!</h4>
                <p className="text-sm text-muted">You'll be added to your Zone's official WhatsApp group. Get ready to connect, collaborate, and grow.</p>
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
