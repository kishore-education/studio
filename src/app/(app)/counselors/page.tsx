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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar, Clock, Loader, Sparkles, User } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const counselors = [
  {
    id: 1,
    name: "Dr. Anya Sharma",
    specializations: ["Anxiety", "Stress Management", "Relationships"],
    bio: "With over 10 years of experience, Dr. Sharma uses a cognitive-behavioral approach to help students navigate academic and personal challenges.",
    image: "https://picsum.photos/200/200?random=1",
    aiHint: "woman professional",
    email: "anya.sharma@wellness.edu",
    phone: "+1 (555) 123-4567",
    availability: {
      "Monday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
      "Tuesday": ["09:00", "10:00", "13:00", "14:00", "15:00"],
      "Wednesday": ["10:00", "11:00", "14:00", "15:00", "16:00"],
      "Thursday": ["09:00", "10:00", "11:00", "13:00", "14:00"],
      "Friday": ["09:00", "10:00", "11:00"]
    }
  },
  {
    id: 2,
    name: "Michael Chen, LPC",
    specializations: ["Depression", "Grief", "Life Transitions"],
    bio: "Michael provides a compassionate and person-centered space for students to explore their feelings and develop coping mechanisms.",
    image: "https://picsum.photos/200/200?random=2",
    aiHint: "man professional",
    email: "michael.chen@wellness.edu",
    phone: "+1 (555) 234-5678",
    availability: {
      "Monday": ["10:00", "11:00", "13:00", "14:00", "15:00"],
      "Tuesday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
      "Wednesday": ["09:00", "10:00", "13:00", "14:00"],
      "Thursday": ["10:00", "11:00", "14:00", "15:00", "16:00"],
      "Friday": ["13:00", "14:00", "15:00", "16:00"]
    }
  },
  {
    id: 3,
    name: "Dr. Imani Adebayo",
    specializations: ["Trauma", "Cultural Identity", "Anxiety"],
    bio: "Dr. Adebayo specializes in culturally-sensitive therapy and trauma-informed care, creating a safe environment for healing.",
    image: "https://picsum.photos/200/200?random=3",
    aiHint: "woman smile",
    email: "imani.adebayo@wellness.edu",
    phone: "+1 (555) 345-6789",
    availability: {
      "Monday": ["13:00", "14:00", "15:00", "16:00"],
      "Tuesday": ["09:00", "10:00", "11:00", "13:00", "14:00"],
      "Wednesday": ["09:00", "10:00", "11:00", "15:00", "16:00"],
      "Thursday": ["09:00", "10:00", "13:00", "14:00", "15:00"],
      "Friday": ["09:00", "10:00", "11:00", "14:00", "15:00"]
    }
  },
  {
    id: 4,
    name: "David Lee, LCSW",
    specializations: ["Stress Management", "ADHD", "Academic Success"],
    bio: "David focuses on practical strategies to help students with executive functioning, time management, and reducing academic stress.",
    image: "https://picsum.photos/200/200?random=4",
    aiHint: "man smiling",
    email: "david.lee@wellness.edu",
    phone: "+1 (555) 456-7890",
    availability: {
      "Monday": ["09:00", "10:00", "11:00", "14:00", "15:00"],
      "Tuesday": ["10:00", "11:00", "13:00", "14:00", "16:00"],
      "Wednesday": ["09:00", "10:00", "13:00", "14:00", "15:00"],
      "Thursday": ["09:00", "11:00", "13:00", "15:00", "16:00"],
      "Friday": ["10:00", "11:00", "13:00", "14:00"]
    }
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

const bookingSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  phone: z.string().min(10, "Please enter a valid phone number."),
  reason: z.string().min(10, "Please describe the reason for your appointment."),
  day: z.string().min(1, "Please select a day."),
  time: z.string().min(1, "Please select a time."),
});

interface BookingDialogProps {
  counselor: typeof counselors[0];
  children: React.ReactNode;
}

function BookingDialog({ counselor, children }: BookingDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const { toast } = useToast();

  const bookingForm = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      reason: "",
      day: "",
      time: "",
    },
  });

  const handleBooking = (values: z.infer<typeof bookingSchema>) => {
    // In a real app, this would make an API call to book the appointment
    toast({
      title: "Appointment Requested!",
      description: `Your appointment with ${counselor.name} on ${values.day} at ${values.time} has been requested. You will receive a confirmation email shortly.`,
    });
    setIsOpen(false);
    bookingForm.reset();
    setSelectedDay("");
    setSelectedTime("");
  };

  const getAvailableDays = () => {
    return Object.keys(counselor.availability);
  };

  const getAvailableTimes = (day: string) => {
    return counselor.availability[day as keyof typeof counselor.availability] || [];
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Book Appointment with {counselor.name}
          </DialogTitle>
          <DialogDescription>
            Schedule a session with our counselor. All appointments are 50 minutes long.
          </DialogDescription>
        </DialogHeader>

        <Form {...bookingForm}>
          <form onSubmit={bookingForm.handleSubmit(handleBooking)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={bookingForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={bookingForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="Enter your email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={bookingForm.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your phone number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={bookingForm.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason for Appointment</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Briefly describe what you'd like to discuss"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <Label className="text-base font-medium">Available Time Slots</Label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground mb-2 block">Select Day</Label>
                  <div className="space-y-2">
                    {getAvailableDays().map((day) => (
                      <Button
                        key={day}
                        type="button"
                        variant={selectedDay === day ? "default" : "outline"}
                        className="w-full justify-start"
                        onClick={() => {
                          setSelectedDay(day);
                          setSelectedTime("");
                          bookingForm.setValue("day", day);
                          bookingForm.setValue("time", "");
                        }}
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        {day}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm text-muted-foreground mb-2 block">Select Time</Label>
                  <div className="space-y-2">
                    {selectedDay && getAvailableTimes(selectedDay).map((time) => (
                      <Button
                        key={time}
                        type="button"
                        variant={selectedTime === time ? "default" : "outline"}
                        className="w-full justify-start"
                        onClick={() => {
                          setSelectedTime(time);
                          bookingForm.setValue("time", time);
                        }}
                      >
                        <Clock className="w-4 h-4 mr-2" />
                        {time}
                      </Button>
                    ))}
                    {selectedDay && getAvailableTimes(selectedDay).length === 0 && (
                      <p className="text-sm text-muted-foreground">No available times for this day</p>
                    )}
                    {!selectedDay && (
                      <p className="text-sm text-muted-foreground">Please select a day first</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!selectedDay || !selectedTime}>
                Book Appointment
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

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
              <p className="text-muted-foreground mb-4">{counselor.bio}</p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span>{counselor.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>{counselor.phone}</span>
                </div>
                
                <div className="pt-2">
                  <Label className="text-sm font-medium text-muted-foreground">Available Days:</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {Object.keys(counselor.availability).map((day) => (
                      <Badge key={day} variant="outline" className="text-xs">
                        {day}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="gap-2">
              <BookingDialog counselor={counselor}>
                <Button className="flex-1">
                  <Calendar className="w-4 h-4 mr-2" />
                  Book Appointment
                </Button>
              </BookingDialog>
              <Button variant="outline" className="flex-1">
                <User className="w-4 h-4 mr-2" />
                View Profile
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
