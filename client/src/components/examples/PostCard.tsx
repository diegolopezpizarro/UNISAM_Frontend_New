import { PostCard } from "../PostCard";
import libraryImage from "@assets/generated_images/University_library_study_space_1aceafac.png";

export default function PostCardExample() {
  const post = {
    id: "1",
    title: "Cómo elegir la universidad adecuada: 7 factores clave",
    slug: "como-elegir-universidad",
    description: "Descubre los aspectos más importantes a considerar al seleccionar tu futura universidad y cómo evaluarlos correctamente.",
    category: "Guías",
    date: "15 Mar 2024",
    readTime: "5 min",
    coverImage: libraryImage,
  };

  return (
    <div className="max-w-sm p-6">
      <PostCard post={post} />
    </div>
  );
}
