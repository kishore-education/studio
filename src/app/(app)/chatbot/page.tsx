"use client";

import { generateCopingStrategies } from "@/ai/flows/generate-coping-strategies";
import { identifyRelevantCounselors } from "@/ai/flows/identify-relevant-counselors";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, Loader, User, Volume2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const phq9Questions = [
  "Little interest or pleasure in doing things",
  "Feeling down, depressed, or hopeless",
  "Trouble falling or staying asleep, or sleeping too much",
  "Feeling tired or having little energy",
  "Poor appetite or overeating",
  "Feeling bad about yourself or that you are a failure or have let yourself or your family down",
  "Trouble concentrating on things, such as reading the newspaper or watching television",
  "Moving or speaking so slowly that other people could have noticed. Or the opposite - being so fidgety or restless that you have been moving around a lot more than usual",
  "Thoughts that you would be better off dead, or of hurting yourself"
];

const gad7Questions = [
  "Feeling nervous, anxious, or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it's hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid as if something awful might happen"
];

const allQuestions = [
  ...phq9Questions.map((q, i) => ({ question: q, type: 'phq9', index: i })),
  ...gad7Questions.map((q, i) => ({ question: q, type: 'gad7', index: i }))
];

const totalQuestions = allQuestions.length;

// Different response scales for different types of questions
const responseScales = {
  frequency: [
    { value: "0", label: "Not at all" },
    { value: "1", label: "Several days" },
    { value: "2", label: "More than half the days" },
    { value: "3", label: "Nearly every day" }
  ],
  intensity: [
    { value: "0", label: "Not at all" },
    { value: "1", label: "Mild" },
    { value: "2", label: "Moderate" },
    { value: "3", label: "Severe" }
  ],
  agreement: [
    { value: "0", label: "Strongly disagree" },
    { value: "1", label: "Disagree" },
    { value: "2", label: "Agree" },
    { value: "3", label: "Strongly agree" }
  ],
  severity: [
    { value: "0", label: "None" },
    { value: "1", label: "Mild" },
    { value: "2", label: "Moderate" },
    { value: "3", label: "Severe" }
  ],
  presence: [
    { value: "0", label: "Not at present" },
    { value: "1", label: "Rarely present" },
    { value: "2", label: "Sometimes present" },
    { value: "3", label: "Often present" }
  ]
};

// Map each question to its appropriate response scale
const questionScaleMapping = {
  // PHQ-9 mappings
  'phq9-0': 'frequency', // Little interest or pleasure
  'phq9-1': 'frequency', // Feeling down, depressed
  'phq9-2': 'frequency', // Trouble sleeping
  'phq9-3': 'frequency', // Feeling tired
  'phq9-4': 'frequency', // Poor appetite
  'phq9-5': 'agreement', // Feeling bad about yourself
  'phq9-6': 'frequency', // Trouble concentrating
  'phq9-7': 'frequency', // Psychomotor agitation/retardation
  'phq9-8': 'presence',  // Suicidal thoughts
  
  // GAD-7 mappings
  'gad7-0': 'frequency', // Feeling nervous
  'gad7-1': 'frequency', // Can't stop worrying
  'gad7-2': 'frequency', // Worrying too much
  'gad7-3': 'frequency', // Trouble relaxing
  'gad7-4': 'frequency', // Being restless
  'gad7-5': 'frequency', // Easily annoyed
  'gad7-6': 'frequency'  // Feeling afraid
};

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

export default function ChatbotPage() {
  const [strategies, setStrategies] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [assessmentResults, setAssessmentResults] = useState<{
    phq9Score: number;
    gad7Score: number;
    phq9Severity: string;
    gad7Severity: string;
    needsConsultation: boolean;
    recommendedCounselors: string[];
  } | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isAssessmentComplete, setIsAssessmentComplete] = useState(false);
  const { toast } = useToast();

  // Fallback strategies when AI is not available
  const generateFallbackStrategies = (phq9Severity: string, gad7Severity: string, phq9Score: number, gad7Score: number) => {
    const strategies = [];
    
    strategies.push("**Assessment Complete - Here are some general coping strategies:**\n");
    
    if (phq9Score >= 10) {
      strategies.push("**For Depression:**");
      strategies.push("• Maintain a regular daily routine and sleep schedule");
      strategies.push("• Engage in physical activity, even light exercise like walking");
      strategies.push("• Practice mindfulness or meditation for 10-15 minutes daily");
      strategies.push("• Stay connected with supportive friends and family");
      strategies.push("• Set small, achievable daily goals");
      strategies.push("");
    }
    
    if (gad7Score >= 10) {
      strategies.push("**For Anxiety:**");
      strategies.push("• Practice deep breathing exercises (4-7-8 technique)");
      strategies.push("• Use grounding techniques: 5-4-3-2-1 sensory method");
      strategies.push("• Limit caffeine and alcohol intake");
      strategies.push("• Break large tasks into smaller, manageable steps");
      strategies.push("• Challenge negative thought patterns");
      strategies.push("");
    }
    
    strategies.push("**General Wellness:**");
    strategies.push("• Maintain social connections and seek support when needed");
    strategies.push("• Practice good sleep hygiene");
    strategies.push("• Engage in activities you enjoy");
    strategies.push("• Consider professional counseling if symptoms persist");
    
    if (phq9Score >= 15 || gad7Score >= 15) {
      strategies.push("");
      strategies.push("⚠️ **Important:** Your scores indicate significant symptoms. Please consider speaking with a mental health professional.");
    }
    
    return strategies.join("\n");
  };

  const currentQuestion = allQuestions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isFirstQuestion = currentQuestionIndex === 0;

  // Get the appropriate response scale for the current question
  const getCurrentQuestionScale = () => {
    const questionKey = `${currentQuestion.type}-${currentQuestion.index}` as keyof typeof questionScaleMapping;
    const scaleType = questionScaleMapping[questionKey] || 'frequency';
    return responseScales[scaleType as keyof typeof responseScales];
  };

  // Get the field name for the current question
  const getCurrentFieldName = () => {
    if (currentQuestion.type === 'phq9') {
      return `phq9.${currentQuestion.index}` as const;
    } else {
      return `gad7.${currentQuestion.index}` as const;
    }
  };

  const currentScale = getCurrentQuestionScale();

  // Get the appropriate description for the current question's scale
  const getCurrentQuestionDescription = () => {
    const questionKey = `${currentQuestion.type}-${currentQuestion.index}` as keyof typeof questionScaleMapping;
    const scaleType = questionScaleMapping[questionKey] || 'frequency';
    
    switch (scaleType) {
      case 'frequency':
        return "Over the last 2 weeks, how often have you been bothered by this problem?";
      case 'intensity':
        return "Over the last 2 weeks, how intense has this feeling been?";
      case 'agreement':
        return "How much do you agree with this statement?";
      case 'severity':
        return "Over the last 2 weeks, how severe has this symptom been?";
      case 'presence':
        return "Over the last 2 weeks, how present have these thoughts been?";
      default:
        return "Over the last 2 weeks, how often have you been bothered by this problem?";
    }
  };

  // Get the scale type name for display
  const getCurrentScaleTypeName = () => {
    const questionKey = `${currentQuestion.type}-${currentQuestion.index}` as keyof typeof questionScaleMapping;
    const scaleType = questionScaleMapping[questionKey] || 'frequency';
    
    switch (scaleType) {
      case 'frequency': return 'Frequency';
      case 'intensity': return 'Intensity';
      case 'agreement': return 'Agreement';
      case 'severity': return 'Severity';
      case 'presence': return 'Presence';
      default: return 'Frequency';
    }
  };

  const formSchema = z.object({
    phq9: z.array(z.string()).length(9),
    gad7: z.array(z.string()).length(7),
    additionalInfo: z.string().optional(),
  }).refine((data) => {
    // Only validate the current question
    const currentQ = allQuestions[currentQuestionIndex];
    const value = currentQ.type === 'phq9' ? data.phq9[currentQ.index] : data.gad7[currentQ.index];
    return value && value.trim() !== '';
  }, {
    message: "Please select an answer for this question",
    path: [currentQuestion.type, currentQuestion.index]
  });

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleQuestionSubmit = (values: z.infer<typeof formSchema>) => {
    // Store the answer for current question
    const fieldName = currentQuestion.type === 'phq9' ? `phq9.${currentQuestion.index}` : `gad7.${currentQuestion.index}`;
    // The form already has the value, so we just proceed

    if (isLastQuestion) {
      // This is the last question, proceed to calculate results
      handleFinalSubmit(values);
    } else {
      // Move to next question
      handleNext();
    }
  };

  async function handleFinalSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setStrategies(null);
    setAudioSrc(null);
    setAssessmentResults(null);

    try {
      // Calculate scores
      const phq9Score = values.phq9.reduce((sum, val) => sum + parseInt(val || "0"), 0);
      const gad7Score = values.gad7.reduce((sum, val) => sum + parseInt(val || "0"), 0);

      // Determine severity
      const getPHQ9Severity = (score: number) => {
        if (score <= 4) return "Minimal";
        if (score <= 9) return "Mild";
        if (score <= 14) return "Moderate";
        if (score <= 19) return "Moderately Severe";
        return "Severe";
      };

      const getGAD7Severity = (score: number) => {
        if (score <= 4) return "Minimal";
        if (score <= 9) return "Mild";
        if (score <= 14) return "Moderate";
        return "Severe";
      };

      const phq9Severity = getPHQ9Severity(phq9Score);
      const gad7Severity = getGAD7Severity(gad7Score);
      const needsConsultation = phq9Score >= 10 || gad7Score >= 10;

      let recommendedCounselors: string[] = [];
      if (needsConsultation) {
        try {
          const counselorResult = await identifyRelevantCounselors({
            needs: `Depression score: ${phq9Score} (${phq9Severity}), Anxiety score: ${gad7Score} (${gad7Severity}). ${values.additionalInfo || ""}`,
            counselorDirectory,
          });
          recommendedCounselors = counselorResult.relevantCounselors;
        } catch (error) {
          console.warn('AI counselor matching unavailable, using fallback:', error);
          // Fallback: recommend counselors based on scores
          if (phq9Score >= 15) {
            recommendedCounselors.push('Michael Chen, LPC');
          }
          if (gad7Score >= 15) {
            recommendedCounselors.push('Dr. Anya Sharma');
          }
          if (recommendedCounselors.length === 0) {
            recommendedCounselors.push('Dr. Anya Sharma', 'Michael Chen, LPC');
          }
        }
      }

      setAssessmentResults({
        phq9Score,
        gad7Score,
        phq9Severity,
        gad7Severity,
        needsConsultation,
        recommendedCounselors,
      });

      // Generate coping strategies
      try {
        const strategyResult = await generateCopingStrategies({
          feeling: `Assessment shows depression severity: ${phq9Severity}, anxiety severity: ${gad7Severity}`,
          situation: `Based on PHQ-9 score of ${phq9Score} and GAD-7 score of ${gad7Score}. ${values.additionalInfo || ""}`,
        });
        setStrategies(strategyResult.strategies);
      } catch (error) {
        console.warn('AI coping strategies unavailable, using fallback:', error);
        // Fallback strategies based on severity
        const fallbackStrategies = generateFallbackStrategies(phq9Severity, gad7Severity, phq9Score, gad7Score);
        setStrategies(fallbackStrategies);
        toast({
          title: "AI services temporarily unavailable",
          description: "We've provided general coping strategies based on your assessment.",
        });
      }
      setIsAssessmentComplete(true);

    } catch (error) {
      console.error("Error processing assessment:", error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "There was a problem with our AI. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phq9: Array(9).fill(""),
      gad7: Array(7).fill(""),
      additionalInfo: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setStrategies(null);
    setAudioSrc(null);
    setAssessmentResults(null);

    try {
      // Calculate scores
      const phq9Score = values.phq9.reduce((sum, val) => sum + parseInt(val || "0"), 0);
      const gad7Score = values.gad7.reduce((sum, val) => sum + parseInt(val || "0"), 0);

      // Determine severity
      const getPHQ9Severity = (score: number) => {
        if (score <= 4) return "Minimal";
        if (score <= 9) return "Mild";
        if (score <= 14) return "Moderate";
        if (score <= 19) return "Moderately Severe";
        return "Severe";
      };

      const getGAD7Severity = (score: number) => {
        if (score <= 4) return "Minimal";
        if (score <= 9) return "Mild";
        if (score <= 14) return "Moderate";
        return "Severe";
      };

      const phq9Severity = getPHQ9Severity(phq9Score);
      const gad7Severity = getGAD7Severity(gad7Score);
      const needsConsultation = phq9Score >= 10 || gad7Score >= 10;

      let recommendedCounselors: string[] = [];
      if (needsConsultation) {
        const counselorResult = await identifyRelevantCounselors({
          needs: `Depression score: ${phq9Score} (${phq9Severity}), Anxiety score: ${gad7Score} (${gad7Severity}). ${values.additionalInfo || ""}`,
          counselorDirectory,
        });
        recommendedCounselors = counselorResult.relevantCounselors;
      }

      setAssessmentResults({
        phq9Score,
        gad7Score,
        phq9Severity,
        gad7Severity,
        needsConsultation,
        recommendedCounselors,
      });

      // Generate coping strategies
      const strategyResult = await generateCopingStrategies({
        feeling: `Assessment shows depression severity: ${phq9Severity}, anxiety severity: ${gad7Severity}`,
        situation: `Based on PHQ-9 score of ${phq9Score} and GAD-7 score of ${gad7Score}. ${values.additionalInfo || ""}`,
      });
      setStrategies(strategyResult.strategies);

    } catch (error) {
      console.error("Error processing assessment:", error);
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
          Mental Health Assessment & AI Support
        </h1>
        <p className="text-lg text-muted-foreground">
          Take our standardized assessments and get personalized coping strategies with professional recommendations.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Mental Health Assessment</CardTitle>
              <CardDescription>
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </CardDescription>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
                ></div>
              </div>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleQuestionSubmit)}>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">
                      {currentQuestion.type === 'phq9' ? 'PHQ-9 Depression Assessment' : 'GAD-7 Anxiety Assessment'}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {getCurrentQuestionDescription()}
                    </p>
                    <div className="mb-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {getCurrentScaleTypeName()} Scale
                      </span>
                    </div>
                    <FormField
                      control={form.control}
                      name={getCurrentFieldName()}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium">
                            {currentQuestion.question}
                          </FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              value={Array.isArray(field.value) ? field.value[0] : field.value}
                              className="flex flex-col space-y-3 mt-4"
                            >
                              {currentScale.map((option) => (
                                <div key={option.value} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors">
                                  <RadioGroupItem value={option.value} id={`question-${currentQuestionIndex}-${option.value}`} />
                                  <label htmlFor={`question-${currentQuestionIndex}-${option.value}`} className="text-sm cursor-pointer flex-1">
                                    {option.label}
                                  </label>
                                </div>
                              ))}
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {isLastQuestion && (
                    <FormField
                      control={form.control}
                      name="additionalInfo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Additional Information (Optional)</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Any additional details about your situation..."
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={isFirstQuestion}
                  >
                    Previous
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader className="mr-2 animate-spin" />}
                    {isLastQuestion ? 'Get Results' : 'Next'}
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card className="min-h-[300px]">
            <CardHeader>
              <CardTitle>Your Assessment Results & Strategies</CardTitle>
              <CardDescription>
                Here are your assessment scores, severity levels, and personalized recommendations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading && (
                <div className="flex items-center justify-center p-8">
                  <Loader className="h-8 w-8 animate-spin text-primary" />
                </div>
              )}
              {assessmentResults && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-blue-900">Depression (PHQ-9)</h4>
                      <p className="text-2xl font-bold text-blue-700">{assessmentResults.phq9Score}/27</p>
                      <p className="text-sm text-blue-600">{assessmentResults.phq9Severity}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-900">Anxiety (GAD-7)</h4>
                      <p className="text-2xl font-bold text-green-700">{assessmentResults.gad7Score}/21</p>
                      <p className="text-sm text-green-600">{assessmentResults.gad7Severity}</p>
                    </div>
                  </div>

                  {assessmentResults.needsConsultation && (
                    <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                      <h4 className="font-semibold text-red-900 mb-2">Professional Consultation Recommended</h4>
                      <p className="text-sm text-red-700 mb-4">
                        Based on your scores, we recommend speaking with a mental health professional.
                      </p>
                      {assessmentResults.recommendedCounselors.length > 0 && (
                        <div>
                          <h5 className="font-medium text-red-900 mb-2">Recommended Counselors:</h5>
                          <div className="space-y-2">
                            {assessmentResults.recommendedCounselors.map((counselorName, index) => {
                              const counselor = counselors.find(c => c.name === counselorName);
                              return counselor ? (
                                <div key={index} className="bg-white p-3 rounded border">
                                  <div className="flex items-center space-x-3">
                                    <img src={counselor.image} alt={counselor.name} className="w-10 h-10 rounded-full" />
                                    <div>
                                      <p className="font-medium">{counselor.name}</p>
                                      <p className="text-sm text-gray-600">{counselor.specializations.join(", ")}</p>
                                    </div>
                                  </div>
                                  <p className="text-sm mt-2">{counselor.bio}</p>
                                </div>
                              ) : (
                                <p key={index} className="text-sm">{counselorName}</p>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {strategies && (
                    <div className="flex gap-4">
                      <div className="p-2 bg-primary/20 rounded-full h-fit">
                        <Bot className="w-5 h-5 text-primary" />
                      </div>
                      <div className="bg-primary/10 p-4 rounded-lg w-full prose prose-sm max-w-none">
                        <div className="flex justify-between items-center mb-2">
                          <p className="font-semibold">
                            Here are some coping strategies that might help:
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
                  )}
                </div>
              )}
              {!isLoading && !assessmentResults && !isAssessmentComplete && (
                <div className="text-center text-muted-foreground p-8">
                  Answer the questions to get your personalized assessment results and strategies.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
