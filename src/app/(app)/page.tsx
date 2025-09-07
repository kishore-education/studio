import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ArrowRight,
  BotMessageSquare,
  HeartHandshake,
  Sparkles,
  Users,
} from "lucide-react";
import Image from "next/image";

const featureCards = [
  {
    title: "AI Chatbot",
    description: "Get instant, personalized support and coping strategies 24/7.",
    href: "/chatbot",
    icon: <BotMessageSquare className="h-8 w-8 text-primary" />,
    cta: "Start a Conversation",
  },
  {
    title: "Wellness Hub",
    description: "Explore curated resources to support your mental wellbeing.",
    href: "/wellness-hub",
    icon: <Sparkles className="h-8 w-8 text-primary" />,
    cta: "Explore Resources",
  },
  {
    title: "Find a Counselor",
    description: "Connect with certified counselors for confidential support.",
    href: "/counselors",
    icon: <HeartHandshake className="h-8 w-8 text-primary" />,
    cta: "See Counselors",
  },
  {
    title: "Community Forum",
    description: "Share experiences and find support in our moderated community.",
    href: "/forum",
    icon: <Users className="h-8 w-8 text-primary" />,
    cta: "Join the Community",
  },
];

export default function DashboardPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 p-4 md:p-8">
        <section className="mb-12">
          <Card className="overflow-hidden shadow-lg">
            <div className="grid md:grid-cols-2">
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">
                  Welcome to Flourish
                </h1>
                <p className="text-lg text-muted-foreground mb-6">
                  Your personal space for mental wellbeing and growth. We're
                  here to support you on your journey.
                </p>
                <div className="flex gap-4">
                  <Button asChild size="lg">
                    <Link href="/chatbot">
                      Talk to Assistant <ArrowRight className="ml-2" />
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="relative h-64 md:h-auto">
                <Image
                  src="https://picsum.photos/800/600"
                  alt="Calm scenery"
                  data-ai-hint="calm nature"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </Card>
        </section>

        <section>
          <h2 className="text-3xl font-bold mb-6">How can we help?</h2>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {featureCards.map((feature) => (
              <Card
                key={feature.title}
                className="flex flex-col justify-between hover:shadow-xl transition-shadow"
              >
                <CardHeader>
                  <div className="mb-4">{feature.icon}</div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={feature.href}>
                      {feature.cta} <ArrowRight className="ml-2" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
