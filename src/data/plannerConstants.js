export const STORAGE_KEY = "annualPlannerStudioData.v2";

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];

export const QUARTER_TEMPLATES = [
  {
    objective: "Build a stable operating system for the year.",
    keyResults: [
      "Set annual priorities and baseline routines",
      "Keep budget and important dates visible",
      "Book overdue appointments or admin tasks"
    ]
  },
  {
    objective: "Turn momentum into repeatable progress.",
    keyResults: [
      "Improve one useful professional skill",
      "Keep monthly reviews on schedule",
      "Reduce one recurring source of friction"
    ]
  },
  {
    objective: "Protect energy and sharpen execution.",
    keyResults: [
      "Finish one significant project",
      "Keep movement and rest consistent",
      "Stay current on files, bills, and deadlines"
    ]
  },
  {
    objective: "Close the year cleanly and prepare the next cycle.",
    keyResults: [
      "Review the year honestly",
      "Wrap up open loops",
      "Set the first action for next year"
    ]
  }
];

export const YEAR_GOAL_TEMPLATES = [
  "Finish the year with a plan I actually used.",
  "Keep money, appointments, and deadlines visible.",
  "Protect health and energy with monthly check-ins.",
  "Keep career or work progress moving every month."
];

export const MONTH_GOAL_TEMPLATES = [
  "Set this month's top outcome",
  "Finish one meaningful project step",
  "Review progress before the month ends"
];

export const SCHEDULE_BLOCKS = [
  ["9:00-10:00", "Wake up, shower, food, meds if applicable, 10-minute room reset"],
  ["10:00-10:30", "Walk, stretch, or get outside"],
  ["10:30-12:00", "Legal, job admin, resume, or applications"],
  ["12:00-1:00", "Lunch"],
  ["1:00-3:00", "Outlier paid work"],
  ["3:00-3:30", "Break"],
  ["3:30-5:30", "Outlier paid work or job applications"],
  ["5:30-7:00", "Dinner, family, reset"],
  ["7:00-8:00", "Light productive task or planning"],
  ["8:00 onward", "Rest without guilt if minimums are done"]
];
