"use client";

import { useState } from "react";

type CurveMilestoneId = "start" | "sell" | "collect" | "scale";

type CurveMilestone = {
  readonly id: CurveMilestoneId;
  readonly title: string;
  readonly description: string;
  readonly outcomeMetric: string;
  readonly color: string;
  readonly glowColor: string;
  readonly cx: number;
  readonly cy: number;
};

const CURVE_PATH =
  "M -60 212 C 150 210, 340 192, 540 158 C 760 120, 960 62, 1260 -22";

const RISING_MILESTONES: readonly CurveMilestone[] = [
  {
    id: "start",
    title: "Start",
    description:
      "Set up a business or personal finance app in minutes. Add products with photos and barcodes on your phone, or record your starting funds. Each app keeps its own data.",
    outcomeMetric: "2 min setup",
    color: "#60a5fa",
    glowColor: "rgba(96, 165, 250, 0.32)",
    cx: 155,
    cy: 204,
  },
  {
    id: "sell",
    title: "Sell",
    description:
      "Ring up sales with tap-to-add tiles, camera barcode scanning, discounts, and Bluetooth receipts. The mobile app is a portable register for faster checkout wherever you work.",
    outcomeMetric: "2.4s checkout",
    color: "#a78bfa",
    glowColor: "rgba(167, 139, 250, 0.32)",
    cx: 450,
    cy: 174,
  },
  {
    id: "collect",
    title: "Collect",
    description:
      "Record Cash, Mobile Money, and Card payments, split tenders, and track customer credit. Daily reports show sales, payments, and the products that move fastest.",
    outcomeMetric: "98.6% collected",
    color: "#fb923c",
    glowColor: "rgba(251, 146, 60, 0.32)",
    cx: 745,
    cy: 116,
  },
  {
    id: "scale",
    title: "Scale",
    description:
      "Add more apps to one account — retail, pharmacy, restaurant, salon, or personal finance — and switch between them at any time. Each app has its own subscription.",
    outcomeMetric: "+34% net margin",
    color: "#34d399",
    glowColor: "rgba(52, 211, 153, 0.36)",
    cx: 1040,
    cy: 38,
  },
];

export function RisingCurveChart() {
  const [activeStage, setActiveStage] = useState<CurveMilestoneId | null>(null);

  return (
    <div className="relative w-full select-none">
      <div className="relative hidden md:block">
        <svg
          viewBox="0 0 1200 280"
          className="h-[210px] w-full overflow-visible lg:h-[250px]"
          aria-label="Rising business trajectory across Start, Sell, Collect, and Scale"
          role="img"
        >
          <defs>
            <linearGradient
              id="scalfinRisingGradient"
              x1="0%"
              y1="85%"
              x2="100%"
              y2="5%"
            >
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
              <stop offset="18%" stopColor="#60a5fa" stopOpacity="1" />
              <stop offset="42%" stopColor="#a78bfa" stopOpacity="1" />
              <stop offset="68%" stopColor="#fb923c" stopOpacity="1" />
              <stop offset="90%" stopColor="#34d399" stopOpacity="1" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.85" />
            </linearGradient>

            <filter
              id="scalfinCurveGlow"
              x="-20%"
              y="-30%"
              width="140%"
              height="160%"
            >
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d={CURVE_PATH}
            fill="none"
            stroke="url(#scalfinRisingGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.22"
            filter="url(#scalfinCurveGlow)"
          />

          <path
            d={CURVE_PATH}
            fill="none"
            stroke="url(#scalfinRisingGradient)"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {RISING_MILESTONES.map((milestone) => {
            const isHovered = milestone.id === activeStage;

            return (
              <g
                key={milestone.id}
                className="cursor-pointer"
                onMouseEnter={() => setActiveStage(milestone.id)}
                onMouseLeave={() => setActiveStage(null)}
              >
                <line
                  x1={milestone.cx}
                  y1={milestone.cy + 14}
                  x2={milestone.cx}
                  y2={276}
                  stroke={isHovered ? milestone.color : "rgba(11, 59, 46, 0.2)"}
                  strokeWidth="1.5"
                  strokeDasharray="2 5"
                />

                <circle
                  cx={milestone.cx}
                  cy={milestone.cy}
                  r={isHovered ? 18 : 14}
                  fill={milestone.glowColor}
                />

                <circle
                  cx={milestone.cx}
                  cy={milestone.cy}
                  r={10}
                  fill="#f4faf6"
                />

                <circle
                  cx={milestone.cx}
                  cy={milestone.cy}
                  r={isHovered ? 7.5 : 6.5}
                  fill={milestone.color}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-2 grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4 md:gap-7 lg:gap-10">
        {RISING_MILESTONES.map((milestone) => {
          const isHovered = milestone.id === activeStage;

          return (
            <div
              key={milestone.id}
              onMouseEnter={() => setActiveStage(milestone.id)}
              onMouseLeave={() => setActiveStage(null)}
              className="group text-left transition-opacity duration-200"
            >
              <div className="mb-2.5 flex items-center gap-2 md:hidden">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: milestone.color }}
                />
                <span className="text-xs font-medium text-[#4c6257] tabular-nums">
                  {milestone.outcomeMetric}
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <h3
                  className={`text-[22px] font-bold tracking-[-0.02em] transition-colors sm:text-[24px] ${
                    isHovered ? "text-[#047857]" : "text-[#0b241b]"
                  }`}
                >
                  {milestone.title}
                </h3>
                <span className="hidden text-xs font-medium text-[#4c6257] tabular-nums md:inline">
                  {milestone.outcomeMetric}
                </span>
              </div>

              <p className="mt-2 text-[14px] leading-[1.6] text-[#42584d]">
                {milestone.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
