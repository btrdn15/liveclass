import { useState } from "react";
import { Socket } from "socket.io-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BarChart3, Plus, X } from "lucide-react";

interface InstructorControlsProps {
  socket: Socket | null;
  roomId: string;
}

export default function InstructorControls({ socket, roomId }: InstructorControlsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);

  const handleAddOption = () => {
    if (options.length < 6) {
      setOptions([...options, ""]);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    
    const validOptions = options.filter(opt => opt.trim() !== "");
    
    if (question.trim() && validOptions.length >= 2 && socket) {
      socket.emit("create-poll", {
        roomId,
        question: question.trim(),
        options: validOptions,
        isActive: true,
      });

      // Reset form
      setQuestion("");
      setOptions(["", ""]);
      setIsDialogOpen(false);
    }
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="default" size="lg" data-testid="button-create-poll">
          <BarChart3 className="mr-2 h-5 w-5" />
          Create Poll
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Create a Poll</DialogTitle>
          <DialogDescription>
            Create an interactive poll for your students to answer in real-time
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleCreatePoll} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="poll-question">Question</Label>
            <Input
              id="poll-question"
              data-testid="input-poll-question"
              placeholder="e.g., What topic should we cover next?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
            />
          </div>

          <div className="space-y-3">
            <Label>Options</Label>
            {options.map((option, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  data-testid={`input-poll-option-${index}`}
                  required
                />
                {options.length > 2 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveOption(index)}
                    data-testid={`button-remove-option-${index}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}

            {options.length < 6 && (
              <Button
                type="button"
                variant="outline"
                onClick={handleAddOption}
                className="w-full"
                data-testid="button-add-option"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Option
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1" data-testid="button-submit-poll">
              Launch Poll
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
