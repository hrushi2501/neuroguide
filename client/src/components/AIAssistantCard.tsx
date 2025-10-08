import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AIAssistantCardProps {
  lastMessage?: string;
  onOpenChat?: () => void;
}

export function AIAssistantCard({ lastMessage, onOpenChat }: AIAssistantCardProps) {
  return (
    <Card className="h-full" data-testid="card-ai-assistant">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-semibold">AI Assistant</CardTitle>
        <Bot className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Latest message</p>
              <p className="text-sm" data-testid="text-last-message">
                {lastMessage || "How can I help you manage your finances today?"}
              </p>
            </div>
          </div>
        </div>

        <Button 
          className="w-full flex items-center gap-2" 
          onClick={onOpenChat}
          data-testid="button-open-chat"
        >
          <MessageSquare className="h-4 w-4" />
          Start Chat
        </Button>

        <div className="text-xs text-muted-foreground space-y-1">
          <p>💡 Ask me about:</p>
          <ul className="list-disc list-inside space-y-0.5 ml-2">
            <li>Transaction explanations</li>
            <li>Budget recommendations</li>
            <li>Spending patterns</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
