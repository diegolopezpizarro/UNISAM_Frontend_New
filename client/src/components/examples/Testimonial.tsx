import { Testimonial } from "../Testimonial";
import femaleAvatar from "@assets/generated_images/Female_student_testimonial_portrait_6c28e50e.png";
import maleAvatar from "@assets/generated_images/Male_student_testimonial_portrait_da9fa038.png";

export default function TestimonialExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
      <Testimonial
        name="María García"
        city="Madrid"
        text="UNISAM me ayudó a encontrar la universidad perfecta en solo 10 minutos. El test es muy completo y los resultados fueron super precisos."
        rating={5}
        avatarUrl={femaleAvatar}
      />
      <Testimonial
        name="Carlos Ruiz"
        city="Barcelona"
        text="Increíble herramienta. Me ahorró muchísimo tiempo comparando opciones y pude tomar una decisión informada sobre mi futuro."
        rating={5}
        avatarUrl={maleAvatar}
      />
    </div>
  );
}
