import type { Day, Topic } from "@/lib/types";

export const TOPIC_LABEL: Record<Topic, string> = {
  probability: "Probability & Risk",
  money: "Money Math",
  data: "Data & Charts",
  ai: "AI Literacy",
  decisions: "Decisions & Biases",
};

/**
 * Seed content for the MVP review. Every answer is hand-checked; the launch set of 21 tasks
 * still needs a pass by the US-English editor.
 */
export const DAYS: Day[] = [
  {
    id: "base-rates",
    topic: "probability",
    title: "Accuracy isn't the whole story",
    idea: [
      "A test can be 99% accurate and still be wrong most of the time it says “yes”.",
      "The trick is the base rate: how common the thing is before you test. When something is rare, even a small error rate produces more false alarms than true hits.",
      "Today: count real people, not percentages.",
    ],
    tasks: [
      {
        id: "coin-streak",
        kind: "choice",
        prompt: "A fair coin lands heads 5 times in a row. What's the chance the next flip is heads?",
        choices: ["Less than 50%", "Exactly 50%", "More than 50%", "About 97%"],
        answer: 1,
        hints: [
          "Does the coin remember what it did before?",
          "Each flip is independent of the ones before it.",
          "A fair coin has the same odds on every single flip.",
        ],
        explanation:
          "50%. Flips are independent, so a streak changes nothing. Expecting tails to be “due” is the gambler's fallacy.",
      },
      {
        id: "false-positives",
        kind: "number",
        prompt:
          "A condition affects 1 in 1,000 people. A test flags 1% of healthy people by mistake. If 10,000 people take it, about how many healthy people get a false positive?",
        answer: 100,
        tolerance: 1,
        suffix: "people",
        hints: [
          "First work out how many of the 10,000 are healthy.",
          "About 10 people have the condition, so about 9,990 are healthy.",
          "Take 1% of 9,990.",
        ],
        explanation:
          "About 100. Roughly 9,990 people are healthy, and 1% of them is 99.9, so about 100 false alarms.",
      },
      {
        id: "positive-result",
        kind: "choice",
        prompt:
          "Same 10,000 people: the ~10 who have the condition all test positive, plus ~100 false positives. You test positive. What's the chance you actually have it?",
        choices: ["About 99%", "About 50%", "About 9%", "About 1%"],
        answer: 2,
        hints: [
          "How many positive results are there in total?",
          "10 true positives + 100 false positives = 110 positives.",
          "Only 10 of those 110 people are actually sick.",
        ],
        explanation:
          "About 9%: 10 real cases out of 110 positive results. A positive result raises the odds from 0.1% to 9%, but it's far from certain.",
      },
    ],
    star: {
      id: "ai-confuses-conditional",
      kind: "spot",
      intro: "An AI assistant explains the same test. Tap the step where it first goes wrong.",
      steps: [
        "1 in 1,000 people have the condition, so P(sick) = 0.001.",
        "The test catches 99% of real cases, so P(positive | sick) = 0.99.",
        "Therefore P(sick | positive) = 0.99.",
        "So if you test positive, you are almost certainly sick.",
      ],
      answer: 2,
      hints: [
        "Steps 1 and 2 restate the facts. Where does it start concluding?",
        "“Positive if sick” and “sick if positive” are different questions.",
        "You worked out the real answer yourself a minute ago: about 9%.",
      ],
      explanation:
        "Step 3 flips the condition. P(positive | sick) is 99%, but P(sick | positive) is only about 9% because false positives outnumber real cases. Step 4 follows from the error.",
    },
  },
  {
    id: "compounding",
    topic: "money",
    title: "Interest on interest",
    idea: [
      "Compound interest means you earn interest on your interest, not only on what you put in.",
      "It looks slow at first and then speeds up. That's why time matters more than the amount you start with.",
      "A handy shortcut, the rule of 72: divide 72 by the yearly rate to get the years it takes to double.",
    ],
    tasks: [
      {
        id: "two-years",
        kind: "choice",
        prompt: "You put $1,000 in an account that earns 10% a year, compounded yearly. How much is there after 2 years?",
        choices: ["$1,020", "$1,100", "$1,200", "$1,210"],
        answer: 3,
        hints: [
          "Work it out one year at a time.",
          "After year 1 you have $1,100.",
          "Year 2 earns 10% of $1,100, not of $1,000.",
        ],
        explanation: "$1,210. Year 1 adds $100; year 2 adds $110 because it earns on $1,100.",
      },
      {
        id: "rule-of-72",
        kind: "number",
        prompt: "Using the rule of 72: at 6% a year, about how many years does it take for money to double?",
        answer: 12,
        tolerance: 0,
        suffix: "years",
        hints: ["Rule of 72: years ≈ 72 ÷ rate.", "The rate here is 6.", "72 ÷ 6 = ?"],
        explanation: "About 12 years: 72 ÷ 6 = 12. The exact answer is 11.9 years.",
      },
      {
        id: "monthly-saving",
        kind: "choice",
        prompt: "You invest $200 a month for 30 years at 7% a year. Roughly how much do you end up with?",
        choices: ["$72,000", "$120,000", "$244,000", "$500,000"],
        answer: 2,
        hints: [
          "$72,000 is just what you put in: $200 × 360 months.",
          "At 7%, money doubles roughly every 10 years.",
          "Early deposits double about 3 times. The total is a lot more than you put in, but less than $500k.",
        ],
        explanation:
          "About $244,000. You put in $72,000; the other ~$172,000 is growth, most of it in the last decade.",
      },
    ],
    star: {
      id: "ai-card-apr",
      kind: "spot",
      intro: "An AI assistant explains a credit card that charges 2% a month. Tap the step where it first goes wrong.",
      steps: [
        "Simple rate: 2% × 12 months = 24% a year.",
        "With monthly compounding, a balance grows by 1.02¹² ≈ 1.268 in a year.",
        "So the effective yearly rate is 12.68%.",
        "That's lower than 24%, so compounding works in your favour.",
      ],
      answer: 2,
      hints: [
        "Check what 1.268 means as a percentage.",
        "Growing by a factor of 1.268 means growing by 26.8%.",
        "The AI dropped a digit in step 3.",
      ],
      explanation:
        "Step 3: 1.268 means +26.8% a year, not 12.68%. Compounding makes the card more expensive than 24%, so step 4 is wrong too because it rests on step 3.",
    },
  },
  {
    id: "small-numbers",
    topic: "data",
    title: "Big percentages, small numbers",
    idea: [
      "Percent changes sound dramatic when the starting number is tiny.",
      "Always ask “percent of what?” and look for the raw numbers behind a headline.",
      "Ups and downs in percent also don't cancel out the way you'd expect.",
    ],
    tasks: [
      {
        id: "headline",
        kind: "number",
        prompt: "Headline: “Incidents up 50% this year!” Last year there were 2 incidents. How many were there this year?",
        answer: 3,
        tolerance: 0,
        suffix: "incidents",
        hints: ["What is 50% of 2?", "50% of 2 is 1.", "Add that to last year's 2."],
        explanation: "3. A “50% jump” here is one extra incident. Small bases make percentages look huge.",
      },
      {
        id: "down-up",
        kind: "number",
        prompt: "A $100 stock falls 50%, then rises 50%. What is it worth now?",
        answer: 75,
        tolerance: 0,
        prefix: "$",
        hints: ["Do the two steps in order.", "After the fall it's worth $50.", "Now take 50% of $50 and add it."],
        explanation: "$75. The 50% rise is on $50, so it only adds $25. A 50% drop needs a 100% rise to recover.",
      },
      {
        id: "meditation",
        kind: "choice",
        prompt:
          "A survey finds that people who meditate report being happier. Which conclusion is best supported?",
        choices: [
          "Meditation makes people happier",
          "Meditators and happiness are linked, but the survey can't say which causes which",
          "Happy people shouldn't bother meditating",
          "The survey must be wrong",
        ],
        answer: 1,
        hints: [
          "Was anyone randomly assigned to meditate?",
          "A survey shows that two things go together, not why.",
          "Maybe happier people are more likely to start meditating, or a third factor drives both.",
        ],
        explanation:
          "The survey shows a correlation. Without an experiment it can't tell whether meditation causes happiness, happiness leads to meditation, or something else (like free time) drives both.",
      },
    ],
    star: {
      id: "ai-fahrenheit",
      kind: "spot",
      intro: "An AI assistant converts 72°F to Celsius. Tap the step that's wrong.",
      steps: ["Subtract 32: 72 − 32 = 40.", "Multiply by 9/5: 40 × 9/5 = 72.", "So 72°F = 72°C."],
      answer: 1,
      hints: [
        "Is 72°C a reasonable room temperature?",
        "Going from Fahrenheit to Celsius makes the number smaller.",
        "The factor should be 5/9, not 9/5.",
      ],
      explanation: "Step 2: multiply by 5/9, not 9/5. 40 × 5/9 ≈ 22.2, so 72°F ≈ 22°C, a normal room.",
    },
  },
];
