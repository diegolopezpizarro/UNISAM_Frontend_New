import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Star } from "lucide-react";

interface TestimonialProps {
  name: string;
  city: string;
  text: string;
  rating: number;
  avatarUrl?: string;
}

export function Testimonial({
  name,
  city,
  text,
  rating,
  avatarUrl,
}: TestimonialProps) {
  return (
    <Card className="p-6 hover-elevate transition-all" data-testid={`card-testimonial-${name.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex gap-4">
        <Avatar className="h-12 w-12">
          {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
          <AvatarFallback>{name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <p className="font-semibold" data-testid="text-testimonial-name">{name}</p>
            <span className="text-sm text-muted-foreground" data-testid="text-testimonial-city">· {city}</span>
          </div>
          <div className="flex gap-0.5 mb-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <p className="text-muted-foreground" data-testid="text-testimonial-content">{text}</p>
        </div>
      </div>
    </Card>
  );
}
