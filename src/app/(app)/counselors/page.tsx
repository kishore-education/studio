"use client";

import { identifyRelevantCounselors } from "@/ai/flows/identify-relevant-counselors";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader, Sparkles } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const counselors = [
  {
    name: "Dr. Anya Sharma",
    specializations: ["Anxiety", "Stress Management", "Relationships"],
    bio: "With over 10 years of experience, Dr. Sharma uses a cognitive-behavioral approach to help students navigate academic and personal challenges.",
    image: "https://picsum.photos/200/200?random=1",
    aiHint: "woman professional"
  },
  {
    name: "Michael Chen, LPC",
    specializations: ["Depression", "Grief", "Life Transitions"],
    bio: "Michael provides a compassionate and person-centered space for students to explore their feelings and develop coping mechanisms.",
    image: "https://picsum.photos/200/200?random=2",
    aiHint: "man professional"
  },
  {
    name: "Dr. Imani Adebayo",
    specializations: ["Trauma", "Cultural Identity", "Anxiety"],
    bio: "Dr. Adebayo specializes in culturally-sensitive therapy and trauma-informed care, creating a safe environment for healing.",
    image: "https://picsum.photos/200/200?random=3",
    aiHint: "woman smile"
  },
  {
    name: "David Lee, LCSW",
    specializations: ["Stress Management", "ADHD", "Academic Success"],
    bio: "David focuses on practical strategies to help students with executive functioning, time management, and reducing academic stress.",
    image: "https://picsum.photos/200/200?random=4",
    aiHint: "man smiling"
  },
];

const counselorDirectory = counselors
  .map(
    (c) =>
      `Name: ${c.name}, Specializations: ${c.specializations.join(", ")}`
  )
  .join("\n");

const formSchema = z.object({
  needs: z
    .string()
    .min(10, "Please describe your needs in a bit more detail."),
});

export default function CounselorsPage() {
  const [recommended, setRecommended] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { needs: "" },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setRecommended([]);
    try {
      const result = await identifyRelevantCounselors({
        ...values,
        counselorDirectory,
      });
      setRecommended(result.relevantCounselors);
      if(result.relevantCounselors.length === 0) {
        toast({
          title: "No specific matches found",
          description: "We couldn't find a perfect match, but all our counselors are here to help.",
        });
      }
    } catch (error) {
      console.error("Error identifying counselors:", error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description:
          "There was a problem with our AI recommender. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <div className="p-4 md:p-8">
      <header className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold tracking-tighter">
          Find a Counselor
        </h1>
        <p className="text-lg text-muted-foreground">
          Connect with professionals who can support your journey.
        </p>
      </header>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="text-primary" /> AI-Powered Recommendations
          </CardTitle>
          <CardDescription>
            Describe what you're looking for, and we'll suggest some counselors
            who might be a good fit. This is confidential and optional.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent>
              <FormField
                control={form.control}
                name="needs"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>My needs and preferences are...</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., 'I'm looking for someone who specializes in anxiety related to exams.' or 'I want to talk to someone about feeling lonely on campus.'"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader className="mr-2 animate-spin" />}
                Find Matches
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <h2 className="text-3xl font-bold mb-6">Our Counselors</h2>
      <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
        {counselors.map((counselor) => (
          <Card
            key={counselor.name}
            className={cn("transition-all", {
              "ring-2 ring-primary shadow-lg": recommended.includes(counselor.name),
            })}
          >
            <CardHeader className="flex flex-row items-start gap-4">
              <Avatar className="w-20 h-20">
                <AvatarImage src={counselor.image} alt={counselor.name} data-ai-hint={counselor.aiHint}/>
                <AvatarFallback>
                  {counselor.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <CardTitle>{counselor.name}</CardTitle>
                <div className="flex flex-wrap gap-2 mt-2">
                  {counselor.specializations.map((spec) => (
                    <Badge key={spec} variant="secondary">
                      {spec}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{counselor.bio}</p>
            </CardContent>
            <CardFooter>
              <Button className="w-full">Contact for Booking</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
