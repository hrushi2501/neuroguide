  import { PanicOverlay } from "../PanicOverlay";
  import { useState } from "react";
  import { Button } from "@/components/ui/button";
  
  export default function PanicOverlayExample() {
    const [open, setOpen] = useState(false);
    
    const contacts = [
      { id: "1", name: "Dr. Sarah Johnson", relation: "Therapist", phone: "+1-555-0123", email: "sarah@therapy.com" },
      { id: "2", name: "Mom", relation: "Family", phone: "+1-555-0456" },
      { id: "3", name: "Crisis Hotline", relation: "24/7 Support", phone: "1-800-273-8255" },
    ];
  
    return (
      <div className="p-6">
        <Button onClick={() => setOpen(true)}>Show Panic Overlay</Button>
        <PanicOverlay open={open} onClose={() => setOpen(false)} contacts={contacts} />
      </div>
    );
  }
  