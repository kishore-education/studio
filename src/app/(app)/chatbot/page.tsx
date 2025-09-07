"use client";

import { generateCopingStrategies } from "@/ai/flows/generate-coping-strategies";
import { textToSpeech } from "@/ai/flows/text-to-speech";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, Loader, User, Volume2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const formSchema = z.object({
  feeling: z.string().min(1, "Please describe how you're feeling."),
  situation: z.string().min(1, "Please describe your situation."),
});

export default function ChatbotPage() {
  const [strategies, setStrategies] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      feeling: "",
      situation: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setStrategies(null);
    setAudioSrc(null);
    try {
      const result = await generateCopingStrategies(values);
      setStrategies(result.strategies);
    } catch (error) {
      console.error("Error generating coping strategies:", error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "There was a problem with our AI. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleReadAloud() {
    if (!strategies) return;
    setIsReading(true);
    setAudioSrc(null);
    try {
      const result = await textToSpeech(strategies);
      setAudioSrc(result.audio);
    } catch (error) {
      console.error("Error generating audio:", error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description:
          "There was a problem generating audio. Please try again later.",
      });
    } finally {
      setIsReading(false);
    }
  }

  return (
    <div className="p-4 md:p-8 space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tighter">
          AI First-Aid Chatbot
        </h1>
        <p className="text-lg text-muted-foreground">
          Feeling overwhelmed? Describe your situation and get immediate,
          personalized coping strategies.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>How are you feeling?</CardTitle>
              <CardDescription>
                Tell us a bit about what's on your mind.
              </CardDescription>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="feeling"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>I'm feeling...</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., stressed, anxious, sad"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="situation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>What's the situation?</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., I have a big exam tomorrow, I had an argument with a friend"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading && <Loader className="mr-2 animate-spin" />}
                    Get Strategies
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card className="min-h-[300px]">
            <CardHeader>
              <CardTitle>Your Coping Strategies</CardTitle>
              <CardDescription>
                Here are some suggestions that might help.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading && (
                <div className="flex items-center justify-center p-8">
                  <Loader className="h-8 w-8 animate-spin text-primary" />
                </div>
              )}
              {strategies && (
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="p-2 bg-muted rounded-full h-fit">
                      <User className="w-5 h-5" />
                    </div>
                    <div className="bg-muted p-4 rounded-lg w-full">
                      <p className="font-semibold">You said:</p>
                      <p className="italic">
                        "{form.getValues("feeling")} because{" "}
                        {form.getValues("situation")}"
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="p-2 bg-primary/20 rounded-full h-fit">
                      <Bot className="w-5 h-5 text-primary" />
                    </div>
                    <div className="bg-primary/10 p-4 rounded-lg w-full prose prose-sm max-w-none">
                      <div className="flex justify-between items-center mb-2">
                        <p className="font-semibold">
                          Here are some strategies that might help:
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleReadAloud}
                          disabled={isReading}
                        >
                          {isReading ? (
                            <Loader className="mr-2 animate-spin" />
                          ) : (
                            <Volume2 className="mr-2" />
                          )}
                          Read Aloud
                        </Button>
                      </div>
                      {audioSrc && (
                        <audio controls autoPlay className="w-full mb-4">
                          <source src={audioSrc} type="audio/wav" />
                          Your browser does not support the audio element.
                        </audio>
                      )}
                      {strategies.split("\n").map((line, index) => (
                        <p key={index}>{line}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {!isLoading && !strategies && (
                <div className="text-center text-muted-foreground p-8">
                  Your personalized strategies will appear here.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
