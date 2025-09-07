import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Headphones, ClipboardCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const articles = [
  {
    title: "Understanding Anxiety",
    description: "Learn about the common signs of anxiety and what you can do.",
    image: "https://picsum.photos/400/300?random=1",
    aiHint: "calm person"
  },
  {
    title: "The Power of Mindfulness",
    description: "Discover how mindfulness can reduce stress and improve focus.",
    image: "https://picsum.photos/400/300?random=2",
    aiHint: "meditation yoga"
  },
  {
    title: "Building Healthy Habits",
    description: "A guide to creating and sticking to positive daily routines.",
    image: "https://picsum.photos/400/300?random=3",
    aiHint: "healthy food"
  },
];

const audios = [
  {
    title: "10-Minute Guided Meditation",
    description: "A short session to calm your mind and find your center.",
    image: "https://picsum.photos/400/300?random=4",
    aiHint: "calm beach"
  },
  {
    title: "Deep Sleep Relaxation",
    description: "Soothing sounds and guidance to help you drift off to sleep.",
    image: "https://picsum.photos/400/300?random=5",
    aiHint: "night sky"
  },
  {
    title: "Focus-Enhancing Soundscape",
    description: "Ambient sounds designed to improve concentration for studying.",
    image: "https://picsum.photos/400/300?random=6",
    aiHint: "library books"
  },
];

const guides = [
  {
    title: "Stress Management Techniques",
    description: "Practical steps to manage and reduce academic and personal stress.",
    image: "https://picsum.photos/400/300?random=7",
    aiHint: "journal writing"
  },
  {
    title: "Exam Preparation Guide",
    description: "Tips for studying effectively and staying calm during exams.",
    image: "https://picsum.photos/400/300?random=8",
    aiHint: "student studying"
  },
  {
    title: "Social Connection Toolkit",
    description: "Ideas for building meaningful connections with peers on campus.",
    image: "https://picsum.photos/400/300?random=9",
    aiHint: "friends talking"
  },
];

const ResourceCard = ({ title, description, image, aiHint }: { title: string, description: string, image: string, aiHint: string }) => (
  <Card className="overflow-hidden hover:shadow-xl transition-shadow">
    <CardHeader className="p-0">
      <div className="relative aspect-[4/3]">
        <Image src={image} alt={title} data-ai-hint={aiHint} fill className="object-cover" />
      </div>
    </CardHeader>
    <CardContent className="p-4">
      <CardTitle className="text-xl mb-2">{title}</CardTitle>
      <CardDescription>{description}</CardDescription>
    </CardContent>
    <CardFooter className="p-4">
       <Button asChild variant="outline">
          <Link href="#">Read More</Link>
        </Button>
    </CardFooter>
  </Card>
);

export default function WellnessHubPage() {
  return (
    <div className="p-4 md:p-8">
      <header className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold tracking-tighter">Wellness Hub</h1>
        <p className="text-lg text-muted-foreground">
          A curated collection of resources to help you thrive.
        </p>
      </header>
      <Tabs defaultValue="articles" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="articles">
            <BookOpen className="mr-2" /> Articles
          </TabsTrigger>
          <TabsTrigger value="audios">
            <Headphones className="mr-2" /> Audios
          </TabsTrigger>
          <TabsTrigger value="guides">
            <ClipboardCheck className="mr-2" /> Guides
          </TabsTrigger>
        </TabsList>
        <TabsContent value="articles">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((item) => (
              <ResourceCard key={item.title} {...item} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="audios">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {audios.map((item) => (
              <ResourceCard key={item.title} {...item} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="guides">
           <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((item) => (
              <ResourceCard key={item.title} {...item} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
