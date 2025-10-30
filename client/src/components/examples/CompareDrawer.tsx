import { CompareDrawer } from "../CompareDrawer";

export default function CompareDrawerExample() {
  const items = [
    {
      id: "1",
      name: "Universidad Complutense de Madrid",
      type: "Pública",
      city: "Madrid",
      price: "1.500€/año",
      gradeRequirement: "8.5",
      matchPercentage: 87,
    },
    {
      id: "2",
      name: "Universidad de Barcelona",
      type: "Pública",
      city: "Barcelona",
      price: "1.800€/año",
      gradeRequirement: "8.8",
      matchPercentage: 82,
    },
  ];

  return (
    <div className="p-6">
      <CompareDrawer items={items} />
    </div>
  );
}
