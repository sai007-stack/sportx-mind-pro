import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Stethoscope, Send, Loader2, Heart, Activity } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const MedicalAI = () => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('medical-ai-chat', {
        body: { message: input }
      });

      if (error) throw error;

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Medical AI error:', error);
      toast({
        title: "Error",
        description: "Failed to get medical advice. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Stethoscope className="h-10 w-10 text-primary" />
            <h1 className="text-4xl font-bold">Medical AI Assistant</h1>
          </div>
          <p className="text-muted-foreground">
            Get instant guidance on injury prevention, recovery, and sports medicine
          </p>
        </div>

        <Alert className="mb-6 border-primary/50">
          <Activity className="h-4 w-4" />
          <AlertDescription>
            <strong>Disclaimer:</strong> This AI assistant provides general health guidance only. 
            For serious injuries or persistent pain, please consult a healthcare professional.
          </AlertDescription>
        </Alert>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-500" />
              What can I help you with?
            </CardTitle>
            <CardDescription>
              Ask about injuries, recovery exercises, first aid, or preventive care
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 mb-4 max-h-[400px] overflow-y-auto">
              {messages.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="mb-4">Start a conversation to get medical guidance</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <Badge variant="secondary">First Aid Tips</Badge>
                    <Badge variant="secondary">Recovery Exercises</Badge>
                    <Badge variant="secondary">Injury Prevention</Badge>
                    <Badge variant="secondary">Pain Management</Badge>
                  </div>
                </div>
              )}
              
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-4 ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg p-4">
                    <Loader2 className="h-5 w-5 animate-spin" />
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Textarea
                placeholder="Describe your symptoms, ask about recovery, or request first aid advice..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
                className="min-h-[80px]"
              />
              <Button
                onClick={sendMessage}
                disabled={isLoading || !input.trim()}
                size="icon"
                className="h-[80px] w-[80px]"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Topics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setInput("What are the first aid steps for a sprained ankle?")}
              >
                🏃 Sprained Ankle Care
              </Button>
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setInput("How can I prevent knee injuries while running?")}
              >
                🦵 Knee Injury Prevention
              </Button>
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setInput("What exercises help with lower back pain recovery?")}
              >
                🧘 Back Pain Recovery
              </Button>
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setInput("How do I treat muscle soreness after intense training?")}
              >
                💪 Muscle Soreness Relief
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default MedicalAI;