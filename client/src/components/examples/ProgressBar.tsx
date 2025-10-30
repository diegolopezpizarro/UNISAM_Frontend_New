import { ProgressBar } from "../ProgressBar";

export default function ProgressBarExample() {
  return (
    <div className="max-w-md p-6 space-y-8">
      <ProgressBar currentStep={1} totalSteps={7} />
      <ProgressBar currentStep={3} totalSteps={7} />
      <ProgressBar currentStep={7} totalSteps={7} />
    </div>
  );
}
