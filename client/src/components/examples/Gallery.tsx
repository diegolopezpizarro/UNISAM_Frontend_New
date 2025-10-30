import { Gallery } from "../Gallery";
import modernCampus from "@assets/generated_images/Modern_university_campus_exterior_9545a14a.png";
import historicCampus from "@assets/generated_images/Historic_university_building_facade_2d6aa889.png";
import library from "@assets/generated_images/University_library_study_space_1aceafac.png";
import heroImage from "@assets/generated_images/Hero_students_collaboration_campus_d79539e6.png";

export default function GalleryExample() {
  const images = [modernCampus, historicCampus, library, heroImage];

  return (
    <div className="max-w-2xl p-6">
      <Gallery images={images} />
    </div>
  );
}
