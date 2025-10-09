import { X, Phone, Mail, Users, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  email?: string;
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
      className="fixed inset-0 z-50 flex flex-col items-center justify-center 
                 bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-900 
                 text-white transition-opacity duration-300 animate-in fade-in"
      data-testid="overlay-panic"
    >
      {/* 🩵 Soothing Header */}
      <div className="text-center mb-8 space-y-2 animate-in slide-in-from-top">
        <h1 className="text-5xl font-semibold text-white tracking-tight">
          You’re Safe 💜
        </h1>
        <p className="text-lg text-white/80">
          Take a deep breath. Everything is under control.
        </p>
      </div>

      {/* 🧘 Main Content - two balanced columns */}
      <div
        className="w-full max-w-6xl grid md:grid-cols-2 gap-6 px-6 md:px-10
                   items-stretch justify-center"
      >
        {/* LEFT: Emergency Contacts */}
        <div
          className="flex flex-col bg-white/10 backdrop-blur-md rounded-2xl 
                     p-6 shadow-lg border border-white/10 overflow-hidden"
        >
          <h2 className="text-xl font-medium mb-4 text-white/90">
            Emergency Contacts
          </h2>

          <div className="flex-1 overflow-y-auto space-y-4">
            {contacts.length === 0 ? (
              <p className="text-white/60 text-sm">
                You have no contacts listed. Add some in settings.
              </p>
            ) : (
              contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="p-4 rounded-xl bg-white/5 border border-white/10 
                             hover:bg-white/15 transition"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-white">{contact.name}</p>
                      <p className="text-sm text-white/60">
                        {contact.relation}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <a href={`tel:${contact.phone}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-white/30 text-white/90 hover:bg-white/10"
                        >
                          <Phone className="h-4 w-4" />
                        </Button>
                      </a>
                      {contact.email && (
                        <a href={`mailto:${contact.email}`}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-white/30 text-white/90 hover:bg-white/10"
                          >
                            <Mail className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT: Helpful Actions */}
        <div
          className="flex flex-col justify-between bg-white/10 backdrop-blur-md 
                     rounded-2xl p-6 shadow-lg border border-white/10"
        >
          <div className="space-y-6 flex-1 flex flex-col justify-center">
            <h2 className="text-xl font-medium text-white/90 mb-2">
              Helpful Resources
            </h2>

            <Button
              size="lg"
              className="w-full bg-indigo-500/80 hover:bg-indigo-500 
                         text-white transition-all shadow-md rounded-xl"
              onClick={() => (window.location.href = "/community")}
            >
              <Users className="h-5 w-5 mr-2" />
              Go to Community
            </Button>

            <Button
              size="lg"
              className="w-full bg-purple-500/80 hover:bg-purple-500 
                         text-white transition-all shadow-md rounded-xl"
              onClick={() => {
                // 🧠 Trigger existing chatbot (n8n)
                const chatbotButton = document.querySelector<HTMLButtonElement>(
                  '[data-testid="button-chatbot"]',
                );
                if (chatbotButton) chatbotButton.click();
              }}
            >
              <Bot className="h-5 w-5 mr-2" />
              Talk to AI Assistant
            </Button>
          </div>
        </div>
      </div>

      {/* 🌿 Exit Button */}
      <div className="mt-10">
        <Button
          size="lg"
          variant="outline"
          className="bg-white/10 hover:bg-white/20 text-white 
                     border-white/30 rounded-full px-8 py-3 transition-all"
          onClick={onClose}
          data-testid="button-close-panic"
        >
          <X className="h-5 w-5 mr-2" />
          Exit Panic Mode
        </Button>
      </div>
    </div>
  );
}
