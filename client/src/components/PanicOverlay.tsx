import { X, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  email?: string | undefined;
  methodPreference?: string | undefined;
}

interface PanicOverlayProps {
  open: boolean;
  onClose: () => void;
  contacts: EmergencyContact[];
}

export function PanicOverlay({ open, onClose, contacts }: PanicOverlayProps) {
  if (!open) return null;

  return (
    <div 
      className="fixed inset-0 bg-[hsl(200,15%,25%)] bg-opacity-95 backdrop-blur-md z-50 flex items-center justify-center p-6"
      data-testid="overlay-panic"
    >
      <div className="max-w-2xl w-full space-y-6 animate-in fade-in duration-300">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-semibold text-white">You're Safe</h1>
          <p className="text-lg text-white/80">Take a deep breath. Help is available.</p>
        </div>

        <Card className="bg-white/95 dark:bg-card/95">
          <CardHeader>
            <CardTitle>Emergency Contacts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {contacts.map((contact) => (
              <div 
                key={contact.id} 
                className="p-4 rounded-lg border bg-card hover-elevate"
                data-testid={`contact-${contact.id}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold">{contact.name}</p>
                    <p className="text-sm text-muted-foreground">{contact.relation}</p>
                  </div>
                  <div className="flex gap-2">
                    <a href={`tel:${contact.phone}`}>
                      <Button size="sm" variant="outline" data-testid={`button-call-${contact.id}`}>
                        <Phone className="h-4 w-4" />
                      </Button>
                    </a>
                    {contact.email && (
                      <a href={`mailto:${contact.email}`}>
                        <Button size="sm" variant="outline" data-testid={`button-email-${contact.id}`}>
                          <Mail className="h-4 w-4" />
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-center gap-4">
          <Button 
            size="lg" 
            variant="outline" 
            className="bg-white/95 hover:bg-white"
            onClick={onClose}
            data-testid="button-close-panic"
          >
            <X className="h-4 w-4 mr-2" />
            Return to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
