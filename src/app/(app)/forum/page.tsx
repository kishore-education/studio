import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle } from "lucide-react";
import Link from "next/link";

const forumThreads = [
  {
    topic: "Struggling to balance classes and social life",
    author: "Anonymous_Lion",
    replies: 12,
    lastPost: "5 hours ago",
    tags: ["Stress", "Social"],
  },
  {
    topic: "Tips for dealing with exam anxiety?",
    author: "User_291",
    replies: 25,
    lastPost: "1 day ago",
    tags: ["Exams", "Anxiety"],
  },
  {
    topic: "Feeling lonely and homesick",
    author: "Anonymous_Fox",
    replies: 8,
    lastPost: "2 days ago",
    tags: ["Loneliness"],
  },
  {
    topic: "Great mindfulness apps you'd recommend",
    author: "MindfulStudent",
    replies: 15,
    lastPost: "3 days ago",
    tags: ["Resources"],
  },
  {
    topic: "How do you make friends in a new city?",
    author: "NewOnCampus",
    replies: 18,
    lastPost: "4 days ago",
    tags: ["Social"],
  },
];

export default function ForumPage() {
  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <header className="space-y-2 mb-4 md:mb-0">
          <h1 className="text-4xl font-bold tracking-tighter">
            Community Forum
          </h1>
          <p className="text-lg text-muted-foreground">
            A safe and moderated space to share and connect with peers.
          </p>
        </header>
        <Button asChild>
          <Link href="#">
            <PlusCircle className="mr-2" /> Start a New Conversation
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Discussion Threads</CardTitle>
          <CardDescription>
            All posts are anonymous by default unless you choose otherwise.
            Please be kind and respectful.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50%]">Topic</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead className="text-center">Replies</TableHead>
                <TableHead className="text-right">Last Post</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {forumThreads.map((thread) => (
                <TableRow key={thread.topic} className="cursor-pointer hover:bg-muted/50">
                  <TableCell>
                    <p className="font-medium hover:underline">{thread.topic}</p>
                    <p className="text-sm text-muted-foreground">by {thread.author}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {thread.tags.map((tag) => (
                        <Badge key={tag} variant="outline">{tag}</Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">{thread.replies}</TableCell>
                  <TableCell className="text-right">{thread.lastPost}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
