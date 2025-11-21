import { useState } from "react";
import { Socket } from "socket.io-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { X, BarChart3, CheckCircle2 } from "lucide-react";
import type { Poll } from "@shared/schema";

interface PollPanelProps {
  socket: Socket | null;
  poll: Poll;
  results: Record<number, number>;
  username: string;
  isInstructor: boolean;
  onClose: () => void;
}

export default function PollPanel({ socket, poll, results, username, isInstructor, onClose }: PollPanelProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasVoted, setHasVoted] = useState(false);

  const totalVotes = Object.values(results).reduce((sum, count) => sum + count, 0);

  const handleVote = () => {
    if (selectedOption !== null && socket && !hasVoted) {
      socket.emit("vote", {
        pollId: poll.id,
        username,
        optionIndex: selectedOption,
      });
      setHasVoted(true);
    }
  };

  const handleClosePoll = () => {
    if (socket && isInstructor) {
      socket.emit("close-poll", { pollId: poll.id });
    }
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[80vh] flex flex-col animate-in slide-in-from-bottom duration-300">
        <CardHeader className="border-b">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                <BarChart3 className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-xl font-semibold mb-1" data-testid="text-poll-question">
                  {poll.question}
                </CardTitle>
                <CardDescription>
                  {hasVoted ? "Your response has been recorded" : "Select an option and submit your response"}
                </CardDescription>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              data-testid="button-close-poll"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-auto p-6">
          {!hasVoted ? (
            <div className="space-y-4">
              <RadioGroup value={selectedOption?.toString()} onValueChange={(v) => setSelectedOption(parseInt(v))}>
                {poll.options.map((option, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 p-4 rounded-md border hover-elevate active-elevate-2"
                    data-testid={`poll-option-${index}`}
                  >
                    <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                    <Label
                      htmlFor={`option-${index}`}
                      className="flex-1 text-base cursor-pointer"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={handleVote}
                  disabled={selectedOption === null}
                  className="flex-1"
                  size="lg"
                  data-testid="button-submit-vote"
                >
                  <CheckCircle2 className="mr-2 h-5 w-5" />
                  Submit Vote
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center py-4 px-6 bg-primary/10 rounded-md border border-primary/20">
                <CheckCircle2 className="h-8 w-8 text-primary mx-auto mb-2" />
                <p className="font-medium">Thank you for voting!</p>
                <p className="text-sm text-muted-foreground mt-1">Live results below</p>
              </div>

              {poll.options.map((option, index) => {
                const votes = results[index] || 0;
                const percentage = totalVotes > 0 ? (votes / totalVotes) * 100 : 0;

                return (
                  <div key={index} className="space-y-2" data-testid={`poll-result-${index}`}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{option}</span>
                      <span className="text-muted-foreground">
                        {votes} {votes === 1 ? "vote" : "votes"} ({percentage.toFixed(0)}%)
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })}

              <div className="text-center text-sm text-muted-foreground pt-2">
                Total votes: {totalVotes}
              </div>
            </div>
          )}
        </CardContent>

        {isInstructor && (
          <div className="border-t p-4">
            <Button
              variant="destructive"
              onClick={handleClosePoll}
              className="w-full"
              data-testid="button-close-poll-instructor"
            >
              Close Poll
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
