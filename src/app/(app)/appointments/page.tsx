"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar, Clock, Filter, MapPin, User } from "lucide-react";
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
    email: "anya.sharma@wellness.edu",
    phone: "+1 (555) 123-4567",
    location: "Wellness Center, Room 101",
    sessionType: ["In-Person", "Virtual"],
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
    email: "michael.chen@wellness.edu",
    phone: "+1 (555) 234-5678",
    location: "Wellness Center, Room 102",
    sessionType: ["In-Person", "Virtual"],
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
    email: "imani.adebayo@wellness.edu",
    phone: "+1 (555) 345-6789",
    location: "Wellness Center, Room 103",
    sessionType: ["In-Person", "Virtual"],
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
    email: "david.lee@wellness.edu",
    phone: "+1 (555) 456-7890",
    location: "Wellness Center, Room 104",
    sessionType: ["In-Person", "Virtual"],
    availability: {
      "Monday": ["09:00", "10:00", "11:00", "14:00", "15:00"],
      "Tuesday": ["10:00", "11:00", "13:00", "14:00", "16:00"],
      "Wednesday": ["09:00", "10:00", "13:00", "14:00", "15:00"],
      "Thursday": ["09:00", "11:00", "13:00", "15:00", "16:00"],
      "Friday": ["10:00", "11:00", "13:00", "14:00"]
    }
  },
];

const bookingSchema = z.object({
  counselorId: z.string().min(1, "Please select a counselor."),
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  phone: z.string().min(10, "Please enter a valid phone number."),
  sessionType: z.string().min(1, "Please select a session type."),
  day: z.string().min(1, "Please select a day."),
  time: z.string().min(1, "Please select a time."),
  reason: z.string().min(10, "Please describe the reason for your appointment."),
  urgency: z.string().min(1, "Please select urgency level."),
});

export default function AppointmentsPage() {
  const [selectedCounselor, setSelectedCounselor] = useState<typeof counselors[0] | null>(null);
  const [filterSpecialization, setFilterSpecialization] = useState("all");
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      counselorId: "",
      name: "",
      email: "",
      phone: "",
      sessionType: "",
      day: "",
      time: "",
      reason: "",
      urgency: "",
    },
  });

  const allSpecializations = [...new Set(counselors.flatMap(c => c.specializations))];
  
  const filteredCounselors = filterSpecialization && filterSpecialization !== "all"
    ? counselors.filter(c => c.specializations.includes(filterSpecialization))
    : counselors;

  const handleBooking = (values: z.infer<typeof bookingSchema>) => {
    const counselor = counselors.find(c => c.id.toString() === values.counselorId);
    toast({
      title: "Appointment Booked Successfully!",
      description: `Your ${values.sessionType.toLowerCase()} session with ${counselor?.name} on ${values.day} at ${values.time} has been confirmed.`,
    });
    setIsBookingOpen(false);
    form.reset();
    setSelectedCounselor(null);
  };

  const openBookingDialog = (counselor: typeof counselors[0]) => {
    setSelectedCounselor(counselor);
    form.setValue("counselorId", counselor.id.toString());
    setIsBookingOpen(true);
  };

  const getAvailableDays = () => {
    if (!selectedCounselor) return [];
    return Object.keys(selectedCounselor.availability);
  };

  const getAvailableTimes = (day: string) => {
    if (!selectedCounselor) return [];
    return selectedCounselor.availability[day as keyof typeof selectedCounselor.availability] || [];
  };

  return (
    <div className="p-4 md:p-8">
      <header className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold tracking-tighter">
          Book Appointment
        </h1>
        <p className="text-lg text-muted-foreground">
          Schedule a session with our mental health professionals.
        </p>
      </header>

      {/* Filter Section */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="text-primary" />
            Filter Counselors
          </CardTitle>
          <CardDescription>
            Find the right counselor based on specialization.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={filterSpecialization} onValueChange={setFilterSpecialization}>
            <SelectTrigger className="w-full md:w-80">
              <SelectValue placeholder="Select specialization (optional)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Specializations</SelectItem>
              {allSpecializations.map((spec) => (
                <SelectItem key={spec} value={spec}>
                  {spec}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Counselors Grid */}
      <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
        {filteredCounselors.map((counselor) => (
          <Card key={counselor.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-start gap-4">
              <Avatar className="w-20 h-20">
                <AvatarImage src={counselor.image} alt={counselor.name} />
                <AvatarFallback>
                  {counselor.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <h3 className="font-semibold text-lg">{counselor.name}</h3>
                <div className="flex flex-wrap gap-1">
                  {counselor.specializations.map((spec) => (
                    <Badge key={spec} variant="secondary" className="text-xs">
                      {spec}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">{counselor.bio}</p>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{counselor.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span>{counselor.sessionType.join(", ")}</span>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Next Available:</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {Object.entries(counselor.availability).slice(0, 3).map(([day, times]) => (
                    times.length > 0 && (
                      <Badge key={day} variant="outline" className="text-xs">
                        {day}: {times[0]}
                      </Badge>
                    )
                  ))}
                </div>
              </div>

              <Button 
                className="w-full" 
                onClick={() => openBookingDialog(counselor)}
              >
                <Calendar className="w-4 h-4 mr-2" />
                Book Appointment
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Booking Dialog */}
      <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Book Appointment
              {selectedCounselor && ` with ${selectedCounselor.name}`}
            </DialogTitle>
            <DialogDescription>
              Fill out the form below to schedule your appointment. Sessions are 50 minutes long.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleBooking)} className="space-y-6">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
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
                    control={form.control}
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
                  control={form.control}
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
              </div>

              {/* Session Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Session Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="sessionType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Session Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select session type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {selectedCounselor?.sessionType.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="urgency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Urgency Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select urgency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="routine">Routine (2-3 weeks)</SelectItem>
                            <SelectItem value="priority">Priority (1 week)</SelectItem>
                            <SelectItem value="urgent">Urgent (ASAP)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Time Slot Selection */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Choose Time Slot</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium mb-3 block">Available Days</Label>
                    <div className="space-y-2">
                      {getAvailableDays().map((day) => (
                        <Button
                          key={day}
                          type="button"
                          variant={form.watch("day") === day ? "default" : "outline"}
                          className="w-full justify-start"
                          onClick={() => {
                            form.setValue("day", day);
                            form.setValue("time", "");
                          }}
                        >
                          <Calendar className="w-4 h-4 mr-2" />
                          {day}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium mb-3 block">Available Times</Label>
                    <div className="space-y-2">
                      {form.watch("day") && getAvailableTimes(form.watch("day")).map((time) => (
                        <Button
                          key={time}
                          type="button"
                          variant={form.watch("time") === time ? "default" : "outline"}
                          className="w-full justify-start"
                          onClick={() => form.setValue("time", time)}
                        >
                          <Clock className="w-4 h-4 mr-2" />
                          {time}
                        </Button>
                      ))}
                      {form.watch("day") && getAvailableTimes(form.watch("day")).length === 0 && (
                        <p className="text-sm text-muted-foreground">No available times for this day</p>
                      )}
                      {!form.watch("day") && (
                        <p className="text-sm text-muted-foreground">Please select a day first</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Reason for Appointment */}
              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason for Appointment</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Please describe what you'd like to discuss in your session"
                        className="min-h-[100px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setIsBookingOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1"
                  disabled={!form.watch("day") || !form.watch("time")}
                >
                  Confirm Booking
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
