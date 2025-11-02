import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Shield, Plus, CheckCircle, XCircle, Edit, Archive, Search, Trash2, ChevronDown, ChevronUp, Download } from "lucide-react";
import { format } from "date-fns";
import { DeleteConfirmationDialog } from "@/components/DeleteConfirmationDialog";

const invitationCodeSchema = z.object({
  code: z.string().min(6, "El código debe tener al menos 6 caracteres"),
  universityName: z.string().min(3, "El nombre de universidad debe tener al menos 3 caracteres"),
});

type InvitationCodeFormValues = z.infer<typeof invitationCodeSchema>;

interface InvitationCode {
  id: number;
  code: string;
  universityName: string;
  used: boolean;
  usedByEmail: string | null;
  createdAt: string;
  usedAt: string | null;
}

interface UserWithStatus {
  id: string;
  email: string | null;
  createdAt: string;
  updatedAt: string;
  testCount: number;
  favoritesCount: number;
  conversationsCount: number;
  status: "registered" | "tested" | "favorites" | "active";
}

interface UserDetails {
  user: {
    id: string;
    email: string | null;
    createdAt: string;
    updatedAt: string;
  };
  name: string | null;
  recommendations: Array<{
    universityId: string;
    universityName: string;
    matchPercentage: number;
  }>;
  favorites: Array<{
    id: number;
    universityId: string | null;
    universityName: string | null;
    degreeId: string | null;
    degreeName: string | null;
    createdAt: string;
  }>;
  conversations: Array<{
    id: number;
    universityId: number;
    universityName: string;
    createdAt: string;
  }>;
}

// University interface matching UniversityProfile schema
interface University {
  id: number;
  name: string;
  slug: string;
  type: string | null;
  shortDescription: string | null;
  longDescription: string | null;
  campuses: any;
  officialWebsite: string | null;
  contactEmail: string | null;
  phone: string | null;
  accreditations: string[] | null;
  languages: string[] | null;
  costs: any;
  scholarships: any;
  images: string[] | null;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
  status: string;
  publishAt: string | null;
  branding: any;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

// University form schema - name and slug required, rest optional
const universityFormSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  slug: z.string().min(3, "El slug debe tener al menos 3 caracteres"),
  type: z.string().optional(),
  shortDescription: z.string().optional(),
  longDescription: z.string().optional(),
  campuses: z.string().optional(), // JSON string or comma-separated
  officialWebsite: z.string().optional(),
  contactEmail: z.string().email("Email inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  accreditations: z.string().optional(), // One per line
  languages: z.string().optional(), // One per line
  costs: z.string().optional(), // JSON string
  scholarships: z.string().optional(), // JSON string
  images: z.string().optional(), // One URL per line
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  ogImage: z.string().optional(),
  status: z.string(),
  publishAt: z.string().optional(),
});

type UniversityFormValues = z.infer<typeof universityFormSchema>;

// Degree interface matching Degree schema
interface Degree {
  id: number;
  slug: string;
  universityId: number | null;
  name: string;
  branch: string | null;
  modality: string | null;
  campus: string | null;
  duration: string | null;
  ects: number | null;
  language: string | null;
  pricePerCredit: string | null;
  requirements: string | null;
  spots: number | null;
  outcomes: string | null;
  syllabusUrl: string | null;
  description: string | null;
  accreditations: string[] | null;
  images: string[] | null;
  tags: string[] | null;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
  status: string;
  publishAt: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

// Degree form schema - name, slug, universityId required, rest optional
const degreeFormSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  slug: z.string().min(3, "El slug debe tener al menos 3 caracteres"),
  universityId: z.string().min(1, "Debe seleccionar una universidad"),
  branch: z.string().optional(),
  modality: z.string().optional(),
  campus: z.string().optional(),
  duration: z.string().optional(),
  ects: z.string().optional(),
  language: z.string().optional(),
  pricePerCredit: z.string().optional(),
  requirements: z.string().optional(),
  spots: z.string().optional(),
  outcomes: z.string().optional(),
  syllabusUrl: z.string().optional(),
  description: z.string().optional(),
  accreditations: z.string().optional(),
  images: z.string().optional(),
  tags: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  ogImage: z.string().optional(),
  status: z.string(),
  publishAt: z.string().optional(),
});

type DegreeFormValues = z.infer<typeof degreeFormSchema>;

// BlogPost interface matching BlogPost schema
interface BlogPost {
  id: number;
  slug: string;
  title: string;
  summary: string | null;
  body: string;
  author: string | null;
  category: string | null;
  tags: string[] | null;
  coverImage: string | null;
  publishedAt: string | null;
  canonical: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
  status: string;
  publishAt: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

// BlogPost form schema - title, slug, body required, rest optional
const blogPostFormSchema = z.object({
  title: z.string().min(3, "El título debe tener al menos 3 caracteres"),
  slug: z.string().min(3, "El slug debe tener al menos 3 caracteres"),
  body: z.string().min(10, "El contenido debe tener al menos 10 caracteres"),
  author: z.string().optional(),
  category: z.string().optional(),
  summary: z.string().optional(),
  coverImage: z.string().optional(),
  tags: z.string().optional(),
  canonical: z.string().optional(),
  publishedAt: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  ogImage: z.string().optional(),
  status: z.string(),
  publishAt: z.string().optional(),
});

type BlogPostFormValues = z.infer<typeof blogPostFormSchema>;

// ContentPage interface matching ContentPage schema
interface ContentPage {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  bodyMdx: string;
  heroImage: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
  status: string;
  publishAt: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

// ContentPage form schema - title, slug, bodyMdx required, rest optional
const contentPageFormSchema = z.object({
  title: z.string().min(3, "El título debe tener al menos 3 caracteres"),
  slug: z.string().min(3, "El slug debe tener al menos 3 caracteres"),
  bodyMdx: z.string().min(10, "El contenido debe tener al menos 10 caracteres"),
  subtitle: z.string().optional(),
  heroImage: z.string().optional(),
  ctaText: z.string().optional(),
  ctaLink: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  ogImage: z.string().optional(),
  status: z.string(),
  publishAt: z.string().optional(),
});

type ContentPageFormValues = z.infer<typeof contentPageFormSchema>;

function UsersTab({ 
  expandedUserId, 
  setExpandedUserId, 
  handleDeleteUser 
}: {
  expandedUserId: string | null;
  setExpandedUserId: (id: string | null) => void;
  handleDeleteUser: (user: UserWithStatus) => void;
}) {
  const { toast } = useToast();
  const { data: users, isLoading } = useQuery<UserWithStatus[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: userDetails, isLoading: isLoadingDetails } = useQuery<UserDetails>({
    queryKey: [`/api/admin/users/${expandedUserId}/details`],
    enabled: !!expandedUserId,
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/admin/export-test-results", {});
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Exportación exitosa",
        description: `${data.recordsExported} resultados exportados a Google Sheets`,
      });
      // Open the spreadsheet in a new tab
      if (data.spreadsheetUrl) {
        window.open(data.spreadsheetUrl, '_blank');
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error al exportar",
        description: error.message || "No se pudieron exportar los datos",
        variant: "destructive",
      });
    },
  });

  const handleExport = () => {
    exportMutation.mutate();
  };

  const toggleExpand = (userId: string) => {
    setExpandedUserId(expandedUserId === userId ? null : userId);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge variant="default" className="gap-1 bg-green-500 hover:bg-green-600" data-testid={`status-active`}>
            <CheckCircle className="w-3 h-3" />
            Activo
          </Badge>
        );
      case "favorites":
        return (
          <Badge variant="default" className="gap-1 bg-blue-500 hover:bg-blue-600" data-testid={`status-favorites`}>
            <CheckCircle className="w-3 h-3" />
            Con Favoritos
          </Badge>
        );
      case "tested":
        return (
          <Badge variant="default" className="gap-1 bg-yellow-500 hover:bg-yellow-600" data-testid={`status-tested`}>
            <CheckCircle className="w-3 h-3" />
            Test Completado
          </Badge>
        );
      case "registered":
        return (
          <Badge variant="secondary" className="gap-1" data-testid={`status-registered`}>
            <XCircle className="w-3 h-3" />
            Registrado
          </Badge>
        );
      default:
        return <Badge variant="outline">Desconocido</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Usuarios Registrados</CardTitle>
            <CardDescription>
              Vista de todos los usuarios estudiantes y su progreso en el embudo de conversión
            </CardDescription>
          </div>
          <Button
            onClick={handleExport}
            disabled={exportMutation.isPending || !users || users.length === 0}
            className="gap-2"
            data-testid="button-export-google-sheets"
          >
            <Download className="w-4 h-4" />
            {exportMutation.isPending ? "Exportando..." : "Exportar a Google Sheets"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <p className="text-muted-foreground">Cargando usuarios...</p>
          </div>
        ) : !users || users.length === 0 ? (
          <div className="flex justify-center py-8">
            <p className="text-muted-foreground">No hay usuarios registrados</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-center">Tests</TableHead>
                  <TableHead className="text-center">Favoritos</TableHead>
                  <TableHead className="text-center">Conversaciones</TableHead>
                  <TableHead>Fecha de Registro</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <>
                    <TableRow key={user.id} data-testid={`user-row-${user.id}`}>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleExpand(user.id)}
                          data-testid={`button-expand-${user.id}`}
                          className="h-8 w-8 p-0"
                        >
                          {expandedUserId === user.id ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      </TableCell>
                      <TableCell className="font-medium" data-testid={`user-email-${user.id}`}>
                        {user.email || "Sin email"}
                      </TableCell>
                      <TableCell>{getStatusBadge(user.status)}</TableCell>
                      <TableCell className="text-center" data-testid={`user-tests-${user.id}`}>
                        {user.testCount}
                      </TableCell>
                      <TableCell className="text-center" data-testid={`user-favorites-${user.id}`}>
                        {user.favoritesCount}
                      </TableCell>
                      <TableCell className="text-center" data-testid={`user-conversations-${user.id}`}>
                        {user.conversationsCount}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(user.createdAt), "dd/MM/yyyy HH:mm")}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteUser(user)}
                          data-testid={`button-delete-user-${user.id}`}
                          className="gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Borrar
                        </Button>
                      </TableCell>
                    </TableRow>
                    {expandedUserId === user.id && (
                      <TableRow>
                        <TableCell colSpan={8} className="bg-muted/50">
                          {isLoadingDetails ? (
                            <div className="flex justify-center py-4">
                              <p className="text-sm text-muted-foreground">Cargando detalles...</p>
                            </div>
                          ) : userDetails ? (
                            <div className="p-4 space-y-4">
                              <div>
                                <h4 className="font-semibold mb-2">Información del Usuario</h4>
                                <p className="text-sm"><strong>Email:</strong> {userDetails.user.email || "Sin email"}</p>
                                <p className="text-sm"><strong>Nombre:</strong> {userDetails.name || "No disponible"}</p>
                              </div>

                              <div>
                                <h4 className="font-semibold mb-2">Universidades Recomendadas</h4>
                                {userDetails.recommendations.length === 0 ? (
                                  <p className="text-sm text-muted-foreground">No hay recomendaciones</p>
                                ) : (
                                  <ul className="space-y-1">
                                    {userDetails.recommendations.map((rec) => (
                                      <li key={rec.universityId} className="text-sm">
                                        {rec.universityName} - <strong>{rec.matchPercentage}%</strong> de compatibilidad
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>

                              <div>
                                <h4 className="font-semibold mb-2">Favoritos</h4>
                                {userDetails.favorites.length === 0 ? (
                                  <p className="text-sm text-muted-foreground">No hay favoritos</p>
                                ) : (
                                  <ul className="space-y-1">
                                    {userDetails.favorites.map((fav) => (
                                      <li key={fav.id} className="text-sm">
                                        {fav.universityName || fav.degreeName || "Universidad/Grado desconocido"}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>

                              <div>
                                <h4 className="font-semibold mb-2">Conversaciones</h4>
                                {userDetails.conversations.length === 0 ? (
                                  <p className="text-sm text-muted-foreground">No hay conversaciones</p>
                                ) : (
                                  <ul className="space-y-1">
                                    {userDetails.conversations.map((conv) => (
                                      <li key={conv.id} className="text-sm">
                                        {conv.universityName}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="flex justify-center py-4">
                              <p className="text-sm text-muted-foreground">Error al cargar detalles</p>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("invitation-codes");

  // Universities state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isUniversityDialogOpen, setIsUniversityDialogOpen] = useState(false);
  const [editingUniversity, setEditingUniversity] = useState<University | null>(null);

  // Degrees state
  const [degreeSearchQuery, setDegreeSearchQuery] = useState("");
  const [degreeStatusFilter, setDegreeStatusFilter] = useState("all");
  const [degreeUniversityFilter, setDegreeUniversityFilter] = useState("all");
  const [degreeModalityFilter, setDegreeModalityFilter] = useState("all");
  const [degreeBranchFilter, setDegreeBranchFilter] = useState("all");
  const [isDegreeDialogOpen, setIsDegreeDialogOpen] = useState(false);
  const [editingDegree, setEditingDegree] = useState<Degree | null>(null);

  // Blog posts state
  const [blogSearchQuery, setBlogSearchQuery] = useState("");
  const [blogStatusFilter, setBlogStatusFilter] = useState("all");
  const [blogCategoryFilter, setBlogCategoryFilter] = useState("all");
  const [isBlogDialogOpen, setIsBlogDialogOpen] = useState(false);
  const [editingBlogPost, setEditingBlogPost] = useState<BlogPost | null>(null);

  // Content pages state
  const [contentSearchQuery, setContentSearchQuery] = useState("");
  const [contentStatusFilter, setContentStatusFilter] = useState("all");
  const [isContentDialogOpen, setIsContentDialogOpen] = useState(false);
  const [editingContentPage, setEditingContentPage] = useState<ContentPage | null>(null);

  // Delete confirmation state
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    type: "university" | "user" | null;
    id: string | number | null;
    name: string;
  }>({
    open: false,
    type: null,
    id: null,
    name: "",
  });

  // User details expansion state
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);

  // Check if user is authenticated as admin
  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: ['/api/auth/user'],
  });

  const form = useForm<InvitationCodeFormValues>({
    resolver: zodResolver(invitationCodeSchema),
    defaultValues: {
      code: "",
      universityName: "",
    },
  });

  const universityForm = useForm<UniversityFormValues>({
    resolver: zodResolver(universityFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      type: "",
      shortDescription: "",
      longDescription: "",
      campuses: "",
      officialWebsite: "",
      contactEmail: "",
      phone: "",
      accreditations: "",
      languages: "",
      costs: "",
      scholarships: "",
      images: "",
      seoTitle: "",
      seoDescription: "",
      ogImage: "",
      status: "draft",
      publishAt: "",
    },
  });

  const degreeForm = useForm<DegreeFormValues>({
    resolver: zodResolver(degreeFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      universityId: "",
      branch: "",
      modality: "",
      campus: "",
      duration: "",
      ects: "",
      language: "",
      pricePerCredit: "",
      requirements: "",
      spots: "",
      outcomes: "",
      syllabusUrl: "",
      description: "",
      accreditations: "",
      images: "",
      tags: "",
      seoTitle: "",
      seoDescription: "",
      ogImage: "",
      status: "draft",
      publishAt: "",
    },
  });

  const blogPostForm = useForm<BlogPostFormValues>({
    resolver: zodResolver(blogPostFormSchema),
    defaultValues: {
      title: "",
      slug: "",
      body: "",
      author: "",
      category: "",
      summary: "",
      coverImage: "",
      tags: "",
      canonical: "",
      publishedAt: "",
      seoTitle: "",
      seoDescription: "",
      ogImage: "",
      status: "draft",
      publishAt: "",
    },
  });

  const contentPageForm = useForm<ContentPageFormValues>({
    resolver: zodResolver(contentPageFormSchema),
    defaultValues: {
      title: "",
      slug: "",
      bodyMdx: "",
      subtitle: "",
      heroImage: "",
      ctaText: "",
      ctaLink: "",
      seoTitle: "",
      seoDescription: "",
      ogImage: "",
      status: "draft",
      publishAt: "",
    },
  });

  // Fetch invitation codes
  const { data: invitationCodes = [], isLoading: isLoadingCodes } = useQuery<InvitationCode[]>({
    queryKey: ['/api/admin/invitation-codes'],
  });

  // Fetch universities
  const { data: universities = [], isLoading: isLoadingUniversities } = useQuery<University[]>({
    queryKey: ['/api/admin/universities'],
  });

  // Fetch degrees
  const { data: degrees = [], isLoading: isLoadingDegrees } = useQuery<Degree[]>({
    queryKey: ['/api/admin/degrees'],
  });

  // Fetch blog posts
  const { data: blogPosts = [], isLoading: isLoadingBlogPosts } = useQuery<BlogPost[]>({
    queryKey: ['/api/admin/blog-posts'],
  });

  // Fetch content pages
  const { data: contentPages = [], isLoading: isLoadingContentPages } = useQuery<ContentPage[]>({
    queryKey: ['/api/admin/content-pages'],
  });

  // Filter universities
  const filteredUniversities = universities.filter((uni) => {
    const matchesSearch = uni.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         uni.slug.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || uni.status === statusFilter;
    const matchesType = typeFilter === "all" || uni.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  // Filter degrees
  const filteredDegrees = degrees.filter((degree) => {
    const matchesSearch = degree.name.toLowerCase().includes(degreeSearchQuery.toLowerCase()) ||
                         degree.slug.toLowerCase().includes(degreeSearchQuery.toLowerCase());
    const matchesStatus = degreeStatusFilter === "all" || degree.status === degreeStatusFilter;
    const matchesUniversity = degreeUniversityFilter === "all" || degree.universityId?.toString() === degreeUniversityFilter;
    const matchesModality = degreeModalityFilter === "all" || degree.modality === degreeModalityFilter;
    const matchesBranch = degreeBranchFilter === "all" || degree.branch === degreeBranchFilter;
    return matchesSearch && matchesStatus && matchesUniversity && matchesModality && matchesBranch;
  });

  // Filter blog posts
  const filteredBlogPosts = blogPosts.filter((post) => {
    const matchesSearch = post.title.toLowerCase().includes(blogSearchQuery.toLowerCase()) ||
                         (post.summary && post.summary.toLowerCase().includes(blogSearchQuery.toLowerCase()));
    const matchesStatus = blogStatusFilter === "all" || post.status === blogStatusFilter;
    const matchesCategory = blogCategoryFilter === "all" || post.category === blogCategoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Filter content pages
  const filteredContentPages = contentPages.filter((page) => {
    const matchesSearch = page.title.toLowerCase().includes(contentSearchQuery.toLowerCase()) ||
                         (page.subtitle && page.subtitle.toLowerCase().includes(contentSearchQuery.toLowerCase()));
    const matchesStatus = contentStatusFilter === "all" || page.status === contentStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Helper functions for array/JSONB conversion
  const arrayToText = (arr: string[] | null | undefined): string => {
    if (!arr || !Array.isArray(arr)) return "";
    return arr.join("\n");
  };

  const textToArray = (text: string): string[] => {
    if (!text || text.trim() === "") return [];
    return text.split("\n").map(line => line.trim()).filter(line => line !== "");
  };

  const jsonbToText = (obj: any): string => {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    try {
      return JSON.stringify(obj, null, 2);
    } catch {
      return "";
    }
  };

  const textToJsonb = (text: string): any => {
    if (!text || text.trim() === "") return null;
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  };

  // Create invitation code mutation
  const createCodeMutation = useMutation({
    mutationFn: async (formData: InvitationCodeFormValues) => {
      const res = await apiRequest("POST", "/api/admin/invitation-codes", formData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Código creado",
        description: "El código de invitación fue creado exitosamente",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/invitation-codes'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo crear el código de invitación",
      });
    },
  });

  // Create university mutation
  const createUniversityMutation = useMutation({
    mutationFn: async (formData: UniversityFormValues) => {
      const payload = {
        name: formData.name,
        slug: formData.slug,
        type: formData.type || null,
        shortDescription: formData.shortDescription || null,
        longDescription: formData.longDescription || null,
        campuses: textToJsonb(formData.campuses || ""),
        officialWebsite: formData.officialWebsite || null,
        contactEmail: formData.contactEmail || null,
        phone: formData.phone || null,
        accreditations: textToArray(formData.accreditations || ""),
        languages: textToArray(formData.languages || ""),
        costs: textToJsonb(formData.costs || ""),
        scholarships: textToJsonb(formData.scholarships || ""),
        images: textToArray(formData.images || ""),
        seoTitle: formData.seoTitle || null,
        seoDescription: formData.seoDescription || null,
        ogImage: formData.ogImage || null,
        status: formData.status,
        publishAt: formData.publishAt || null,
      };
      const res = await apiRequest("POST", "/api/admin/universities", payload);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Universidad creada",
        description: "La universidad fue creada exitosamente",
      });
      setIsUniversityDialogOpen(false);
      universityForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/universities'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo crear la universidad",
      });
    },
  });

  // Update university mutation
  const updateUniversityMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: number; formData: UniversityFormValues }) => {
      const payload = {
        name: formData.name,
        slug: formData.slug,
        type: formData.type || null,
        shortDescription: formData.shortDescription || null,
        longDescription: formData.longDescription || null,
        campuses: textToJsonb(formData.campuses || ""),
        officialWebsite: formData.officialWebsite || null,
        contactEmail: formData.contactEmail || null,
        phone: formData.phone || null,
        accreditations: textToArray(formData.accreditations || ""),
        languages: textToArray(formData.languages || ""),
        costs: textToJsonb(formData.costs || ""),
        scholarships: textToJsonb(formData.scholarships || ""),
        images: textToArray(formData.images || ""),
        seoTitle: formData.seoTitle || null,
        seoDescription: formData.seoDescription || null,
        ogImage: formData.ogImage || null,
        status: formData.status,
        publishAt: formData.publishAt || null,
      };
      const res = await apiRequest("PATCH", `/api/admin/universities/${id}`, payload);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Universidad actualizada",
        description: "La universidad fue actualizada exitosamente",
      });
      setIsUniversityDialogOpen(false);
      setEditingUniversity(null);
      universityForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/universities'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo actualizar la universidad",
      });
    },
  });

  // Delete university mutation (soft delete - archive)
  const deleteUniversityMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/universities/${id}`);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Universidad archivada",
        description: "La universidad fue archivada exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/universities'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo archivar la universidad",
      });
    },
  });

  // Hard delete university mutation (permanent deletion)
  const hardDeleteUniversityMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/universities/${id}`);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Universidad eliminada",
        description: "La universidad fue eliminada permanentemente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/universities'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo eliminar la universidad",
      });
    },
  });

  // Hard delete user mutation (permanent deletion)
  const hardDeleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest("DELETE", `/api/admin/users/${userId}`);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Usuario eliminado",
        description: "El usuario fue eliminado permanentemente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo eliminar el usuario",
      });
    },
  });

  // Create degree mutation
  const createDegreeMutation = useMutation({
    mutationFn: async (formData: DegreeFormValues) => {
      const payload = {
        name: formData.name,
        slug: formData.slug,
        universityId: parseInt(formData.universityId),
        branch: formData.branch || null,
        modality: formData.modality || null,
        campus: formData.campus || null,
        duration: formData.duration || null,
        ects: formData.ects ? parseInt(formData.ects) : null,
        language: formData.language || null,
        pricePerCredit: formData.pricePerCredit || null,
        requirements: formData.requirements || null,
        spots: formData.spots ? parseInt(formData.spots) : null,
        outcomes: formData.outcomes || null,
        syllabusUrl: formData.syllabusUrl || null,
        description: formData.description || null,
        accreditations: textToArray(formData.accreditations || ""),
        images: textToArray(formData.images || ""),
        tags: textToArray(formData.tags || ""),
        seoTitle: formData.seoTitle || null,
        seoDescription: formData.seoDescription || null,
        ogImage: formData.ogImage || null,
        status: formData.status,
        publishAt: formData.publishAt || null,
      };
      const res = await apiRequest("POST", "/api/admin/degrees", payload);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Grado creado",
        description: "El grado fue creado exitosamente",
      });
      setIsDegreeDialogOpen(false);
      degreeForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/degrees'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo crear el grado",
      });
    },
  });

  // Update degree mutation
  const updateDegreeMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: number; formData: DegreeFormValues }) => {
      const payload = {
        name: formData.name,
        slug: formData.slug,
        universityId: parseInt(formData.universityId),
        branch: formData.branch || null,
        modality: formData.modality || null,
        campus: formData.campus || null,
        duration: formData.duration || null,
        ects: formData.ects ? parseInt(formData.ects) : null,
        language: formData.language || null,
        pricePerCredit: formData.pricePerCredit || null,
        requirements: formData.requirements || null,
        spots: formData.spots ? parseInt(formData.spots) : null,
        outcomes: formData.outcomes || null,
        syllabusUrl: formData.syllabusUrl || null,
        description: formData.description || null,
        accreditations: textToArray(formData.accreditations || ""),
        images: textToArray(formData.images || ""),
        tags: textToArray(formData.tags || ""),
        seoTitle: formData.seoTitle || null,
        seoDescription: formData.seoDescription || null,
        ogImage: formData.ogImage || null,
        status: formData.status,
        publishAt: formData.publishAt || null,
      };
      const res = await apiRequest("PATCH", `/api/admin/degrees/${id}`, payload);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Grado actualizado",
        description: "El grado fue actualizado exitosamente",
      });
      setIsDegreeDialogOpen(false);
      setEditingDegree(null);
      degreeForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/degrees'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo actualizar el grado",
      });
    },
  });

  // Delete degree mutation
  const deleteDegreeMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/degrees/${id}`);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Grado archivado",
        description: "El grado fue archivado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/degrees'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo archivar el grado",
      });
    },
  });

  // Create blog post mutation
  const createBlogPostMutation = useMutation({
    mutationFn: async (formData: BlogPostFormValues) => {
      const payload = {
        title: formData.title,
        slug: formData.slug,
        body: formData.body,
        author: formData.author || null,
        category: formData.category || null,
        summary: formData.summary || null,
        coverImage: formData.coverImage || null,
        tags: textToArray(formData.tags || ""),
        canonical: formData.canonical || null,
        publishedAt: formData.publishedAt || null,
        seoTitle: formData.seoTitle || null,
        seoDescription: formData.seoDescription || null,
        ogImage: formData.ogImage || null,
        status: formData.status,
        publishAt: formData.publishAt || null,
      };
      const res = await apiRequest("POST", "/api/admin/blog-posts", payload);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Post creado",
        description: "El post fue creado exitosamente",
      });
      setIsBlogDialogOpen(false);
      blogPostForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/blog-posts'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo crear el post",
      });
    },
  });

  // Update blog post mutation
  const updateBlogPostMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: number; formData: BlogPostFormValues }) => {
      const payload = {
        title: formData.title,
        slug: formData.slug,
        body: formData.body,
        author: formData.author || null,
        category: formData.category || null,
        summary: formData.summary || null,
        coverImage: formData.coverImage || null,
        tags: textToArray(formData.tags || ""),
        canonical: formData.canonical || null,
        publishedAt: formData.publishedAt || null,
        seoTitle: formData.seoTitle || null,
        seoDescription: formData.seoDescription || null,
        ogImage: formData.ogImage || null,
        status: formData.status,
        publishAt: formData.publishAt || null,
      };
      const res = await apiRequest("PATCH", `/api/admin/blog-posts/${id}`, payload);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Post actualizado",
        description: "El post fue actualizado exitosamente",
      });
      setIsBlogDialogOpen(false);
      setEditingBlogPost(null);
      blogPostForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/blog-posts'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo actualizar el post",
      });
    },
  });

  // Delete blog post mutation
  const deleteBlogPostMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/blog-posts/${id}`);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Post archivado",
        description: "El post fue archivado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/blog-posts'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo archivar el post",
      });
    },
  });

  // Create content page mutation
  const createContentPageMutation = useMutation({
    mutationFn: async (formData: ContentPageFormValues) => {
      const payload = {
        title: formData.title,
        slug: formData.slug,
        bodyMdx: formData.bodyMdx,
        subtitle: formData.subtitle || null,
        heroImage: formData.heroImage || null,
        ctaText: formData.ctaText || null,
        ctaLink: formData.ctaLink || null,
        seoTitle: formData.seoTitle || null,
        seoDescription: formData.seoDescription || null,
        ogImage: formData.ogImage || null,
        status: formData.status,
        publishAt: formData.publishAt || null,
      };
      const res = await apiRequest("POST", "/api/admin/content-pages", payload);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Página creada",
        description: "La página fue creada exitosamente",
      });
      setIsContentDialogOpen(false);
      contentPageForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/content-pages'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo crear la página",
      });
    },
  });

  // Update content page mutation
  const updateContentPageMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: number; formData: ContentPageFormValues }) => {
      const payload = {
        title: formData.title,
        slug: formData.slug,
        bodyMdx: formData.bodyMdx,
        subtitle: formData.subtitle || null,
        heroImage: formData.heroImage || null,
        ctaText: formData.ctaText || null,
        ctaLink: formData.ctaLink || null,
        seoTitle: formData.seoTitle || null,
        seoDescription: formData.seoDescription || null,
        ogImage: formData.ogImage || null,
        status: formData.status,
        publishAt: formData.publishAt || null,
      };
      const res = await apiRequest("PATCH", `/api/admin/content-pages/${id}`, payload);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Página actualizada",
        description: "La página fue actualizada exitosamente",
      });
      setIsContentDialogOpen(false);
      setEditingContentPage(null);
      contentPageForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/content-pages'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo actualizar la página",
      });
    },
  });

  // Delete content page mutation
  const deleteContentPageMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/content-pages/${id}`);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Página archivada",
        description: "La página fue archivada exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/content-pages'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo archivar la página",
      });
    },
  });

  const onSubmit = (data: InvitationCodeFormValues) => {
    createCodeMutation.mutate(data);
  };

  const onUniversitySubmit = (data: UniversityFormValues) => {
    if (editingUniversity) {
      updateUniversityMutation.mutate({ id: editingUniversity.id, formData: data });
    } else {
      createUniversityMutation.mutate(data);
    }
  };

  const handleCreateUniversity = () => {
    setEditingUniversity(null);
    universityForm.reset({
      name: "",
      slug: "",
      type: "",
      shortDescription: "",
      longDescription: "",
      campuses: "",
      officialWebsite: "",
      contactEmail: "",
      phone: "",
      accreditations: "",
      languages: "",
      costs: "",
      scholarships: "",
      images: "",
      seoTitle: "",
      seoDescription: "",
      ogImage: "",
      status: "draft",
      publishAt: "",
    });
    setIsUniversityDialogOpen(true);
  };

  const handleEditUniversity = (university: University) => {
    setEditingUniversity(university);
    universityForm.reset({
      name: university.name,
      slug: university.slug,
      type: university.type || "",
      shortDescription: university.shortDescription || "",
      longDescription: university.longDescription || "",
      campuses: jsonbToText(university.campuses),
      officialWebsite: university.officialWebsite || "",
      contactEmail: university.contactEmail || "",
      phone: university.phone || "",
      accreditations: arrayToText(university.accreditations),
      languages: arrayToText(university.languages),
      costs: jsonbToText(university.costs),
      scholarships: jsonbToText(university.scholarships),
      images: arrayToText(university.images),
      seoTitle: university.seoTitle || "",
      seoDescription: university.seoDescription || "",
      ogImage: university.ogImage || "",
      status: university.status,
      publishAt: university.publishAt ? university.publishAt.substring(0, 16) : "",
    });
    setIsUniversityDialogOpen(true);
  };

  const handleArchiveUniversity = (id: number) => {
    if (confirm("¿Estás seguro de que quieres archivar esta universidad?")) {
      deleteUniversityMutation.mutate(id);
    }
  };

  const handleDeleteUniversity = (university: University) => {
    setDeleteDialog({
      open: true,
      type: "university",
      id: university.id,
      name: university.name,
    });
  };

  const handleDeleteUser = (user: UserWithStatus) => {
    setDeleteDialog({
      open: true,
      type: "user",
      id: user.id,
      name: user.email || "Usuario sin email",
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.id || !deleteDialog.type) return;

    if (deleteDialog.type === "university") {
      await hardDeleteUniversityMutation.mutateAsync(deleteDialog.id as number);
    } else if (deleteDialog.type === "user") {
      await hardDeleteUserMutation.mutateAsync(deleteDialog.id as string);
    }
  };

  const onDegreeSubmit = (data: DegreeFormValues) => {
    if (editingDegree) {
      updateDegreeMutation.mutate({ id: editingDegree.id, formData: data });
    } else {
      createDegreeMutation.mutate(data);
    }
  };

  const handleCreateDegree = () => {
    setEditingDegree(null);
    degreeForm.reset({
      name: "",
      slug: "",
      universityId: "",
      branch: "",
      modality: "",
      campus: "",
      duration: "",
      ects: "",
      language: "",
      pricePerCredit: "",
      requirements: "",
      spots: "",
      outcomes: "",
      syllabusUrl: "",
      description: "",
      accreditations: "",
      images: "",
      tags: "",
      seoTitle: "",
      seoDescription: "",
      ogImage: "",
      status: "draft",
      publishAt: "",
    });
    setIsDegreeDialogOpen(true);
  };

  const handleEditDegree = (degree: Degree) => {
    setEditingDegree(degree);
    degreeForm.reset({
      name: degree.name,
      slug: degree.slug,
      universityId: degree.universityId?.toString() || "",
      branch: degree.branch || "",
      modality: degree.modality || "",
      campus: degree.campus || "",
      duration: degree.duration || "",
      ects: degree.ects?.toString() || "",
      language: degree.language || "",
      pricePerCredit: degree.pricePerCredit || "",
      requirements: degree.requirements || "",
      spots: degree.spots?.toString() || "",
      outcomes: degree.outcomes || "",
      syllabusUrl: degree.syllabusUrl || "",
      description: degree.description || "",
      accreditations: arrayToText(degree.accreditations),
      images: arrayToText(degree.images),
      tags: arrayToText(degree.tags),
      seoTitle: degree.seoTitle || "",
      seoDescription: degree.seoDescription || "",
      ogImage: degree.ogImage || "",
      status: degree.status,
      publishAt: degree.publishAt ? degree.publishAt.substring(0, 16) : "",
    });
    setIsDegreeDialogOpen(true);
  };

  const handleArchiveDegree = (id: number) => {
    if (confirm("¿Estás seguro de que quieres archivar este grado?")) {
      deleteDegreeMutation.mutate(id);
    }
  };

  const getUniversityName = (universityId: number | null): string => {
    if (!universityId) return "-";
    const university = universities.find(u => u.id === universityId);
    return university?.name || "-";
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "published":
        return "default";
      case "draft":
        return "secondary";
      case "archived":
        return "outline";
      default:
        return "secondary";
    }
  };

  const getFirstCampus = (campuses: any): string => {
    if (!campuses) return "-";
    if (typeof campuses === "string") {
      try {
        campuses = JSON.parse(campuses);
      } catch {
        return campuses;
      }
    }
    if (Array.isArray(campuses) && campuses.length > 0) {
      const first = campuses[0];
      return first.city || first.name || "-";
    }
    return "-";
  };

  const onBlogPostSubmit = (data: BlogPostFormValues) => {
    if (editingBlogPost) {
      updateBlogPostMutation.mutate({ id: editingBlogPost.id, formData: data });
    } else {
      createBlogPostMutation.mutate(data);
    }
  };

  const handleCreateBlogPost = () => {
    setEditingBlogPost(null);
    blogPostForm.reset({
      title: "",
      slug: "",
      body: "",
      author: "",
      category: "",
      summary: "",
      coverImage: "",
      tags: "",
      canonical: "",
      publishedAt: "",
      seoTitle: "",
      seoDescription: "",
      ogImage: "",
      status: "draft",
      publishAt: "",
    });
    setIsBlogDialogOpen(true);
  };

  const handleEditBlogPost = (post: BlogPost) => {
    setEditingBlogPost(post);
    blogPostForm.reset({
      title: post.title,
      slug: post.slug,
      body: post.body,
      author: post.author || "",
      category: post.category || "",
      summary: post.summary || "",
      coverImage: post.coverImage || "",
      tags: arrayToText(post.tags),
      canonical: post.canonical || "",
      publishedAt: post.publishedAt ? post.publishedAt.substring(0, 16) : "",
      seoTitle: post.seoTitle || "",
      seoDescription: post.seoDescription || "",
      ogImage: post.ogImage || "",
      status: post.status,
      publishAt: post.publishAt ? post.publishAt.substring(0, 16) : "",
    });
    setIsBlogDialogOpen(true);
  };

  const handleArchiveBlogPost = (id: number) => {
    if (confirm("¿Estás seguro de que quieres archivar este post?")) {
      deleteBlogPostMutation.mutate(id);
    }
  };

  const onContentPageSubmit = (data: ContentPageFormValues) => {
    if (editingContentPage) {
      updateContentPageMutation.mutate({ id: editingContentPage.id, formData: data });
    } else {
      createContentPageMutation.mutate(data);
    }
  };

  const handleCreateContentPage = () => {
    setEditingContentPage(null);
    contentPageForm.reset({
      title: "",
      slug: "",
      bodyMdx: "",
      subtitle: "",
      heroImage: "",
      ctaText: "",
      ctaLink: "",
      seoTitle: "",
      seoDescription: "",
      ogImage: "",
      status: "draft",
      publishAt: "",
    });
    setIsContentDialogOpen(true);
  };

  const handleEditContentPage = (page: ContentPage) => {
    setEditingContentPage(page);
    contentPageForm.reset({
      title: page.title,
      slug: page.slug,
      bodyMdx: page.bodyMdx,
      subtitle: page.subtitle || "",
      heroImage: page.heroImage || "",
      ctaText: page.ctaText || "",
      ctaLink: page.ctaLink || "",
      seoTitle: page.seoTitle || "",
      seoDescription: page.seoDescription || "",
      ogImage: page.ogImage || "",
      status: page.status,
      publishAt: page.publishAt ? page.publishAt.substring(0, 16) : "",
    });
    setIsContentDialogOpen(true);
  };

  const handleArchiveContentPage = (id: number) => {
    if (confirm("¿Estás seguro de que quieres archivar esta página?")) {
      deleteContentPageMutation.mutate(id);
    }
  };

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!isLoadingUser && (!user || (user as any).role !== 'admin')) {
      setLocation('/');
    }
  }, [isLoadingUser, user, setLocation]);

  if (isLoadingUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  if (!user || (user as any).role !== 'admin') {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>Panel de Administración - UNISAM</title>
        <meta name="description" content="Panel de administración de UNISAM" />
      </Helmet>

      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Panel de Administración</h1>
          </div>
          <p className="text-muted-foreground">
            Administra códigos de invitación, universidades, cursos y contenido
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="invitation-codes" data-testid="tab-invitation-codes">
              Códigos de Invitación
            </TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">
              Usuarios
            </TabsTrigger>
            <TabsTrigger value="universities" data-testid="tab-universities">
              Universidades
            </TabsTrigger>
            <TabsTrigger value="courses" data-testid="tab-courses">
              Cursos
            </TabsTrigger>
            <TabsTrigger value="blog" data-testid="tab-blog">
              Blog
            </TabsTrigger>
            <TabsTrigger value="content" data-testid="tab-content">
              Contenido
            </TabsTrigger>
          </TabsList>

          <TabsContent value="invitation-codes" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Crear Código de Invitación
                </CardTitle>
                <CardDescription>
                  Crea un nuevo código de invitación vinculado a una universidad específica
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="code"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Código de Invitación</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="UCM2025"
                              data-testid="input-code"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="universityName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre de Universidad</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Universidad Complutense de Madrid"
                              data-testid="input-university-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      disabled={createCodeMutation.isPending}
                      data-testid="button-create-code"
                    >
                      {createCodeMutation.isPending ? "Creando..." : "Crear Código"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Códigos de Invitación</CardTitle>
                <CardDescription>
                  Lista de todos los códigos de invitación creados
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingCodes ? (
                  <p className="text-muted-foreground text-center py-8">Cargando códigos...</p>
                ) : invitationCodes.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No hay códigos de invitación creados
                  </p>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Código</TableHead>
                          <TableHead>Universidad</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead>Usado Por</TableHead>
                          <TableHead>Creado</TableHead>
                          <TableHead>Usado</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {invitationCodes.map((code) => (
                          <TableRow key={code.id} data-testid={`row-code-${code.id}`}>
                            <TableCell className="font-mono font-semibold">
                              {code.code}
                            </TableCell>
                            <TableCell>{code.universityName}</TableCell>
                            <TableCell>
                              {code.used ? (
                                <Badge variant="secondary" className="gap-1">
                                  <CheckCircle className="w-3 h-3" />
                                  Usado
                                </Badge>
                              ) : (
                                <Badge variant="default" className="gap-1">
                                  <XCircle className="w-3 h-3" />
                                  Disponible
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-sm">
                              {code.usedByEmail || "-"}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {format(new Date(code.createdAt), "dd/MM/yyyy HH:mm")}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {code.usedAt
                                ? format(new Date(code.usedAt), "dd/MM/yyyy HH:mm")
                                : "-"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <UsersTab 
              expandedUserId={expandedUserId}
              setExpandedUserId={setExpandedUserId}
              handleDeleteUser={handleDeleteUser}
            />
          </TabsContent>

          <TabsContent value="universities" className="space-y-6">
            {/* Filters and Create Button */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-end">
                  <div className="flex-1">
                    <label className="text-sm font-medium mb-2 block">Buscar</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar universidades..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                        data-testid="input-search-universities"
                      />
                    </div>
                  </div>
                  <div className="w-full md:w-48">
                    <label className="text-sm font-medium mb-2 block">Estado</label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger data-testid="select-status-filter">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-full md:w-48">
                    <label className="text-sm font-medium mb-2 block">Tipo</label>
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                      <SelectTrigger data-testid="select-type-filter">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="publica">Pública</SelectItem>
                        <SelectItem value="privada">Privada</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleCreateUniversity}
                    className="gap-2"
                    data-testid="button-create-university"
                  >
                    <Plus className="w-4 h-4" />
                    Crear Universidad
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Universities Table */}
            <Card>
              <CardHeader>
                <CardTitle>Universidades</CardTitle>
                <CardDescription>
                  {filteredUniversities.length} universidad(es) encontrada(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingUniversities ? (
                  <p className="text-muted-foreground text-center py-8">Cargando universidades...</p>
                ) : filteredUniversities.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No se encontraron universidades
                  </p>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nombre</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Slug</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead>Campus</TableHead>
                          <TableHead>Fecha Creación</TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUniversities.map((university) => (
                          <TableRow key={university.id} data-testid={`row-university-${university.id}`}>
                            <TableCell className="font-semibold">{university.name}</TableCell>
                            <TableCell className="capitalize">{university.type || "-"}</TableCell>
                            <TableCell className="font-mono text-sm">{university.slug}</TableCell>
                            <TableCell>
                              <Badge variant={getStatusBadgeVariant(university.status)}>
                                {university.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">
                              {getFirstCampus(university.campuses)}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {format(new Date(university.createdAt), "dd/MM/yyyy")}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditUniversity(university)}
                                  data-testid={`button-edit-${university.id}`}
                                  className="gap-1"
                                >
                                  <Edit className="w-3 h-3" />
                                  Editar
                                </Button>
                                {university.status !== "archived" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleArchiveUniversity(university.id)}
                                    data-testid={`button-archive-${university.id}`}
                                    className="gap-1"
                                  >
                                    <Archive className="w-3 h-3" />
                                    Archivar
                                  </Button>
                                )}
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleDeleteUniversity(university)}
                                  data-testid={`button-delete-${university.id}`}
                                  className="gap-1"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Borrar
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Create/Edit Dialog */}
            <Dialog open={isUniversityDialogOpen} onOpenChange={setIsUniversityDialogOpen}>
              <DialogContent className="max-w-3xl max-h-[90vh]">
                <DialogHeader>
                  <DialogTitle>
                    {editingUniversity ? "Editar Universidad" : "Crear Universidad"}
                  </DialogTitle>
                  <DialogDescription>
                    {editingUniversity
                      ? "Modifica la información de la universidad"
                      : "Completa los campos para crear una nueva universidad"}
                  </DialogDescription>
                </DialogHeader>
                <ScrollArea className="max-h-[calc(90vh-180px)] pr-4">
                  <Form {...universityForm}>
                    <form onSubmit={universityForm.handleSubmit(onUniversitySubmit)} className="space-y-6">
                      {/* Información Básica */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Información Básica</h3>
                        <FormField
                          control={universityForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nombre *</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Universidad Complutense de Madrid" data-testid="input-university-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={universityForm.control}
                          name="slug"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Slug *</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="universidad-complutense-madrid" data-testid="input-university-slug" />
                              </FormControl>
                              <FormDescription>URL-friendly identifier (único)</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={universityForm.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tipo</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-university-type">
                                    <SelectValue placeholder="Seleccionar tipo" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="publica">Pública</SelectItem>
                                  <SelectItem value="privada">Privada</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={universityForm.control}
                          name="shortDescription"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Descripción Corta</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={2} placeholder="Breve descripción..." data-testid="textarea-short-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={universityForm.control}
                          name="longDescription"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Descripción Larga</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={4} placeholder="Descripción detallada..." data-testid="textarea-long-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Contacto */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Contacto</h3>
                        <FormField
                          control={universityForm.control}
                          name="officialWebsite"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Sitio Web Oficial</FormLabel>
                              <FormControl>
                                <Input {...field} type="url" placeholder="https://www.universidad.edu" data-testid="input-website" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={universityForm.control}
                          name="contactEmail"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email de Contacto</FormLabel>
                              <FormControl>
                                <Input {...field} type="email" placeholder="contacto@universidad.edu" data-testid="input-contact-email" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={universityForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Teléfono</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="+34 91 123 4567" data-testid="input-phone" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Campus */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Campus</h3>
                        <FormField
                          control={universityForm.control}
                          name="campuses"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Campus (JSON)</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={3} placeholder='[{"city": "Madrid", "province": "Madrid"}]' data-testid="textarea-campuses" />
                              </FormControl>
                              <FormDescription>Array JSON de objetos campus</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Académico */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Académico</h3>
                        <FormField
                          control={universityForm.control}
                          name="accreditations"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Acreditaciones</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={3} placeholder="Un item por línea" data-testid="textarea-accreditations" />
                              </FormControl>
                              <FormDescription>Una acreditación por línea</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={universityForm.control}
                          name="languages"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Idiomas</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={2} placeholder="Español&#10;Inglés" data-testid="textarea-languages" />
                              </FormControl>
                              <FormDescription>Un idioma por línea</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Costos y Becas */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Costos y Becas</h3>
                        <FormField
                          control={universityForm.control}
                          name="costs"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Costos (JSON)</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={2} placeholder='{"precioCredito": 15, "tasas": 1200}' data-testid="textarea-costs" />
                              </FormControl>
                              <FormDescription>Objeto JSON con información de costos</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={universityForm.control}
                          name="scholarships"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Becas (JSON)</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={2} placeholder='{"available": true, "types": ["mérito", "necesidad"]}' data-testid="textarea-scholarships" />
                              </FormControl>
                              <FormDescription>Objeto JSON con información de becas</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Imágenes */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Imágenes</h3>
                        <FormField
                          control={universityForm.control}
                          name="images"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>URLs de Imágenes</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={3} placeholder="https://ejemplo.com/imagen1.jpg&#10;https://ejemplo.com/imagen2.jpg" data-testid="textarea-images" />
                              </FormControl>
                              <FormDescription>Una URL por línea</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* SEO */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">SEO</h3>
                        <FormField
                          control={universityForm.control}
                          name="seoTitle"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Título SEO</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Universidad Complutense - Madrid" data-testid="input-seo-title" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={universityForm.control}
                          name="seoDescription"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Descripción SEO</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={2} placeholder="Meta descripción para SEO" data-testid="textarea-seo-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={universityForm.control}
                          name="ogImage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Imagen OG</FormLabel>
                              <FormControl>
                                <Input {...field} type="url" placeholder="https://ejemplo.com/og-image.jpg" data-testid="input-og-image" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Publicación */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Publicación</h3>
                        <FormField
                          control={universityForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Estado</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-status">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="draft">Draft</SelectItem>
                                  <SelectItem value="published">Published</SelectItem>
                                  <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={universityForm.control}
                          name="publishAt"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Programar Publicación</FormLabel>
                              <FormControl>
                                <Input {...field} type="datetime-local" data-testid="input-publish-at" />
                              </FormControl>
                              <FormDescription>Opcional: programa cuándo se publicará</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </form>
                  </Form>
                </ScrollArea>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsUniversityDialogOpen(false);
                      setEditingUniversity(null);
                      universityForm.reset();
                    }}
                    data-testid="button-cancel-university"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    onClick={universityForm.handleSubmit(onUniversitySubmit)}
                    disabled={createUniversityMutation.isPending || updateUniversityMutation.isPending}
                    data-testid="button-save-university"
                  >
                    {createUniversityMutation.isPending || updateUniversityMutation.isPending
                      ? "Guardando..."
                      : "Guardar"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="courses" className="space-y-6">
            {/* Filters and Create Button */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-4 md:flex-row md:items-end">
                    <div className="flex-1">
                      <label className="text-sm font-medium mb-2 block">Buscar</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Buscar grados..."
                          value={degreeSearchQuery}
                          onChange={(e) => setDegreeSearchQuery(e.target.value)}
                          className="pl-10"
                          data-testid="input-search-degrees"
                        />
                      </div>
                    </div>
                    <div className="flex-1">
                      <label className="text-sm font-medium mb-2 block">Estado</label>
                      <Select value={degreeStatusFilter} onValueChange={setDegreeStatusFilter}>
                        <SelectTrigger data-testid="select-filter-status-degrees">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos</SelectItem>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="published">Published</SelectItem>
                          <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1">
                      <label className="text-sm font-medium mb-2 block">Universidad</label>
                      <Select value={degreeUniversityFilter} onValueChange={setDegreeUniversityFilter}>
                        <SelectTrigger data-testid="select-filter-university">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas</SelectItem>
                          {universities.map((uni) => (
                            <SelectItem key={uni.id} value={uni.id.toString()}>
                              {uni.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 md:flex-row md:items-end">
                    <div className="flex-1">
                      <label className="text-sm font-medium mb-2 block">Modalidad</label>
                      <Select value={degreeModalityFilter} onValueChange={setDegreeModalityFilter}>
                        <SelectTrigger data-testid="select-filter-modality">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas</SelectItem>
                          <SelectItem value="presencial">Presencial</SelectItem>
                          <SelectItem value="online">Online</SelectItem>
                          <SelectItem value="mixta">Mixta</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1">
                      <label className="text-sm font-medium mb-2 block">Rama</label>
                      <Select value={degreeBranchFilter} onValueChange={setDegreeBranchFilter}>
                        <SelectTrigger data-testid="select-filter-branch">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas</SelectItem>
                          <SelectItem value="Ingeniería">Ingeniería</SelectItem>
                          <SelectItem value="Salud">Salud</SelectItem>
                          <SelectItem value="Negocios">Negocios</SelectItem>
                          <SelectItem value="Artes">Artes</SelectItem>
                          <SelectItem value="Ciencias">Ciencias</SelectItem>
                          <SelectItem value="Humanidades">Humanidades</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1">
                      <Button onClick={handleCreateDegree} className="w-full md:w-auto" data-testid="button-create-degree">
                        <Plus className="w-4 h-4 mr-2" />
                        Crear Grado
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Degrees Table */}
            <Card>
              <CardHeader>
                <CardTitle>Grados</CardTitle>
                <CardDescription>
                  {filteredDegrees.length} grado{filteredDegrees.length !== 1 ? 's' : ''} encontrado{filteredDegrees.length !== 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingDegrees ? (
                  <p className="text-muted-foreground text-center py-8">Cargando grados...</p>
                ) : filteredDegrees.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No se encontraron grados con los filtros seleccionados
                  </p>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nombre</TableHead>
                          <TableHead>Universidad</TableHead>
                          <TableHead>Rama</TableHead>
                          <TableHead>Modalidad</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead>Campus</TableHead>
                          <TableHead>Duración</TableHead>
                          <TableHead>Creado</TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredDegrees.map((degree) => (
                          <TableRow key={degree.id} data-testid={`row-degree-${degree.id}`}>
                            <TableCell className="font-medium">{degree.name}</TableCell>
                            <TableCell>{getUniversityName(degree.universityId)}</TableCell>
                            <TableCell>{degree.branch || "-"}</TableCell>
                            <TableCell className="capitalize">{degree.modality || "-"}</TableCell>
                            <TableCell>
                              <Badge variant={getStatusBadgeVariant(degree.status)} data-testid={`badge-status-${degree.id}`}>
                                {degree.status}
                              </Badge>
                            </TableCell>
                            <TableCell>{degree.campus || "-"}</TableCell>
                            <TableCell>{degree.duration || "-"}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {format(new Date(degree.createdAt), "dd/MM/yyyy")}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditDegree(degree)}
                                  data-testid={`button-edit-degree-${degree.id}`}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                {degree.status !== "archived" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleArchiveDegree(degree.id)}
                                    data-testid={`button-archive-degree-${degree.id}`}
                                  >
                                    <Archive className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Degree Create/Edit Dialog */}
            <Dialog open={isDegreeDialogOpen} onOpenChange={setIsDegreeDialogOpen}>
              <DialogContent className="max-w-4xl max-h-[90vh]">
                <DialogHeader>
                  <DialogTitle>
                    {editingDegree ? "Editar Grado" : "Crear Nuevo Grado"}
                  </DialogTitle>
                  <DialogDescription>
                    {editingDegree
                      ? "Modifica la información del grado"
                      : "Completa los datos del nuevo grado"}
                  </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-[calc(90vh-200px)] pr-4">
                  <Form {...degreeForm}>
                    <form onSubmit={degreeForm.handleSubmit(onDegreeSubmit)} className="space-y-6">
                      {/* Información Básica */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Información Básica</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={degreeForm.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Nombre *</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Grado en Ingeniería Informática" data-testid="input-degree-name" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={degreeForm.control}
                            name="slug"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Slug *</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="grado-ingenieria-informatica" data-testid="input-degree-slug" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={degreeForm.control}
                          name="universityId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Universidad *</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-degree-university">
                                    <SelectValue placeholder="Selecciona una universidad" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {universities.map((uni) => (
                                    <SelectItem key={uni.id} value={uni.id.toString()}>
                                      {uni.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={degreeForm.control}
                            name="branch"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Rama</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Ingeniería" data-testid="input-degree-branch" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={degreeForm.control}
                            name="modality"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Modalidad</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value || ""}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-degree-modality">
                                      <SelectValue placeholder="Selecciona modalidad" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="presencial">Presencial</SelectItem>
                                    <SelectItem value="online">Online</SelectItem>
                                    <SelectItem value="mixta">Mixta</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      {/* Detalles Académicos */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Detalles Académicos</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={degreeForm.control}
                            name="campus"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Campus</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Campus Centro" data-testid="input-degree-campus" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={degreeForm.control}
                            name="duration"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Duración</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="4 años" data-testid="input-degree-duration" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <FormField
                            control={degreeForm.control}
                            name="ects"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>ECTS</FormLabel>
                                <FormControl>
                                  <Input {...field} type="number" placeholder="240" data-testid="input-degree-ects" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={degreeForm.control}
                            name="language"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Idioma</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Español" data-testid="input-degree-language" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={degreeForm.control}
                            name="pricePerCredit"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Precio por Crédito</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="15.00€" data-testid="input-degree-price" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={degreeForm.control}
                          name="spots"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Plazas Disponibles</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" placeholder="100" data-testid="input-degree-spots" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={degreeForm.control}
                          name="requirements"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Requisitos de Admisión</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={3} placeholder="Requisitos de admisión" data-testid="textarea-degree-requirements" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={degreeForm.control}
                          name="outcomes"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Salidas Profesionales</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={3} placeholder="Salidas profesionales" data-testid="textarea-degree-outcomes" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={degreeForm.control}
                          name="syllabusUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>URL del Plan de Estudios</FormLabel>
                              <FormControl>
                                <Input {...field} type="url" placeholder="https://..." data-testid="input-degree-syllabus" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={degreeForm.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Descripción</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={4} placeholder="Descripción detallada del grado" data-testid="textarea-degree-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Acreditaciones e Imágenes */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Acreditaciones e Imágenes</h3>
                        <FormField
                          control={degreeForm.control}
                          name="accreditations"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Acreditaciones</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={3} placeholder="ANECA&#10;ISO 9001" data-testid="textarea-degree-accreditations" />
                              </FormControl>
                              <FormDescription>Una acreditación por línea</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={degreeForm.control}
                          name="images"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>URLs de Imágenes</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={3} placeholder="https://ejemplo.com/imagen1.jpg&#10;https://ejemplo.com/imagen2.jpg" data-testid="textarea-degree-images" />
                              </FormControl>
                              <FormDescription>Una URL por línea</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={degreeForm.control}
                          name="tags"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tags</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={2} placeholder="tecnología&#10;programación&#10;software" data-testid="textarea-degree-tags" />
                              </FormControl>
                              <FormDescription>Un tag por línea</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* SEO */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">SEO</h3>
                        <FormField
                          control={degreeForm.control}
                          name="seoTitle"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Título SEO</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Grado en Ingeniería Informática - Universidad" data-testid="input-degree-seo-title" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={degreeForm.control}
                          name="seoDescription"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Descripción SEO</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={2} placeholder="Meta descripción para SEO" data-testid="textarea-degree-seo-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={degreeForm.control}
                          name="ogImage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Imagen OG</FormLabel>
                              <FormControl>
                                <Input {...field} type="url" placeholder="https://ejemplo.com/og-image.jpg" data-testid="input-degree-og-image" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Publicación */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Publicación</h3>
                        <FormField
                          control={degreeForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Estado</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-degree-status">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="draft">Draft</SelectItem>
                                  <SelectItem value="published">Published</SelectItem>
                                  <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={degreeForm.control}
                          name="publishAt"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Programar Publicación</FormLabel>
                              <FormControl>
                                <Input {...field} type="datetime-local" data-testid="input-degree-publish-at" />
                              </FormControl>
                              <FormDescription>Opcional: programa cuándo se publicará</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </form>
                  </Form>
                </ScrollArea>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsDegreeDialogOpen(false);
                      setEditingDegree(null);
                      degreeForm.reset();
                    }}
                    data-testid="button-cancel-degree"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    onClick={degreeForm.handleSubmit(onDegreeSubmit)}
                    disabled={createDegreeMutation.isPending || updateDegreeMutation.isPending}
                    data-testid="button-save-degree"
                  >
                    {createDegreeMutation.isPending || updateDegreeMutation.isPending
                      ? "Guardando..."
                      : "Guardar"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="blog" className="space-y-6">
            {/* Blog Filters and Create Button */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-end">
                  <div className="flex-1">
                    <label className="text-sm font-medium mb-2 block">Buscar</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar posts..."
                        value={blogSearchQuery}
                        onChange={(e) => setBlogSearchQuery(e.target.value)}
                        className="pl-9"
                        data-testid="input-search-blog"
                      />
                    </div>
                  </div>
                  <div className="w-full md:w-48">
                    <label className="text-sm font-medium mb-2 block">Estado</label>
                    <Select value={blogStatusFilter} onValueChange={setBlogStatusFilter}>
                      <SelectTrigger data-testid="select-blog-status-filter">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-full md:w-48">
                    <label className="text-sm font-medium mb-2 block">Categoría</label>
                    <Select value={blogCategoryFilter} onValueChange={setBlogCategoryFilter}>
                      <SelectTrigger data-testid="select-blog-category-filter">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="Guías">Guías</SelectItem>
                        <SelectItem value="Noticias">Noticias</SelectItem>
                        <SelectItem value="Consejos">Consejos</SelectItem>
                        <SelectItem value="Otros">Otros</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleCreateBlogPost}
                    className="gap-2"
                    data-testid="button-create-blog-post"
                  >
                    <Plus className="w-4 h-4" />
                    Crear Post
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Blog Posts Table */}
            <Card>
              <CardHeader>
                <CardTitle>Posts de Blog</CardTitle>
                <CardDescription>
                  {filteredBlogPosts.length} post(s) encontrado(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingBlogPosts ? (
                  <p className="text-muted-foreground text-center py-8">Cargando posts...</p>
                ) : filteredBlogPosts.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No se encontraron posts
                  </p>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Título</TableHead>
                          <TableHead>Categoría</TableHead>
                          <TableHead>Autor</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead>Tags</TableHead>
                          <TableHead>Fecha Publicación</TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredBlogPosts.map((post) => (
                          <TableRow key={post.id} data-testid={`row-blog-post-${post.id}`}>
                            <TableCell className="font-semibold">{post.title}</TableCell>
                            <TableCell className="capitalize">{post.category || "-"}</TableCell>
                            <TableCell>{post.author || "-"}</TableCell>
                            <TableCell>
                              <Badge variant={getStatusBadgeVariant(post.status)}>
                                {post.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">
                              {post.tags && post.tags.length > 0
                                ? post.tags.slice(0, 2).join(", ")
                                : "-"}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {post.publishedAt
                                ? format(new Date(post.publishedAt), "dd/MM/yyyy")
                                : "-"}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditBlogPost(post)}
                                  data-testid={`button-edit-blog-${post.id}`}
                                  className="gap-1"
                                >
                                  <Edit className="w-3 h-3" />
                                  Editar
                                </Button>
                                {post.status !== "archived" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleArchiveBlogPost(post.id)}
                                    data-testid={`button-archive-blog-${post.id}`}
                                    className="gap-1"
                                  >
                                    <Archive className="w-3 h-3" />
                                    Archivar
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Blog Post Create/Edit Dialog */}
            <Dialog open={isBlogDialogOpen} onOpenChange={setIsBlogDialogOpen}>
              <DialogContent className="max-w-4xl max-h-[90vh]">
                <DialogHeader>
                  <DialogTitle>
                    {editingBlogPost ? "Editar Post" : "Crear Nuevo Post"}
                  </DialogTitle>
                  <DialogDescription>
                    {editingBlogPost
                      ? "Modifica la información del post"
                      : "Completa los datos del nuevo post"}
                  </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-[calc(90vh-200px)] pr-4">
                  <Form {...blogPostForm}>
                    <form onSubmit={blogPostForm.handleSubmit(onBlogPostSubmit)} className="space-y-6">
                      {/* Contenido */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Contenido</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={blogPostForm.control}
                            name="title"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Título *</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Título del post" data-testid="input-blog-title" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={blogPostForm.control}
                            name="slug"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Slug *</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="titulo-del-post" data-testid="input-blog-slug" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={blogPostForm.control}
                            name="author"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Autor</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Nombre del autor" data-testid="input-blog-author" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={blogPostForm.control}
                            name="category"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Categoría</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value || ""}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-blog-category">
                                      <SelectValue placeholder="Seleccionar categoría" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="Guías">Guías</SelectItem>
                                    <SelectItem value="Noticias">Noticias</SelectItem>
                                    <SelectItem value="Consejos">Consejos</SelectItem>
                                    <SelectItem value="Otros">Otros</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={blogPostForm.control}
                          name="summary"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Resumen</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={3} placeholder="Breve resumen del post" data-testid="textarea-blog-summary" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={blogPostForm.control}
                          name="body"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Contenido *</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={20} placeholder="Escribe el contenido en formato MDX..." data-testid="textarea-blog-body" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={blogPostForm.control}
                          name="coverImage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Imagen de Portada</FormLabel>
                              <FormControl>
                                <Input {...field} type="url" placeholder="https://ejemplo.com/imagen.jpg" data-testid="input-blog-cover-image" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Metadata */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Metadata</h3>
                        <FormField
                          control={blogPostForm.control}
                          name="tags"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tags</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={3} placeholder="universidad&#10;grado&#10;admisión" data-testid="textarea-blog-tags" />
                              </FormControl>
                              <FormDescription>Un tag por línea</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={blogPostForm.control}
                          name="canonical"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>URL Canónica</FormLabel>
                              <FormControl>
                                <Input {...field} type="url" placeholder="https://ejemplo.com/articulo-original" data-testid="input-blog-canonical" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={blogPostForm.control}
                          name="publishedAt"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Fecha de Publicación</FormLabel>
                              <FormControl>
                                <Input {...field} type="datetime-local" data-testid="input-blog-published-at" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* SEO */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">SEO</h3>
                        <FormField
                          control={blogPostForm.control}
                          name="seoTitle"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Título SEO</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Título para motores de búsqueda" data-testid="input-blog-seo-title" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={blogPostForm.control}
                          name="seoDescription"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Descripción SEO</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={2} placeholder="Descripción para motores de búsqueda" data-testid="textarea-blog-seo-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={blogPostForm.control}
                          name="ogImage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Imagen OG</FormLabel>
                              <FormControl>
                                <Input {...field} type="url" placeholder="https://ejemplo.com/og-image.jpg" data-testid="input-blog-og-image" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Publicación */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Publicación</h3>
                        <FormField
                          control={blogPostForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Estado</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-blog-status">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="draft">Draft</SelectItem>
                                  <SelectItem value="published">Published</SelectItem>
                                  <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={blogPostForm.control}
                          name="publishAt"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Programar Publicación</FormLabel>
                              <FormControl>
                                <Input {...field} type="datetime-local" data-testid="input-blog-publish-at" />
                              </FormControl>
                              <FormDescription>Opcional: programa cuándo se publicará</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </form>
                  </Form>
                </ScrollArea>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsBlogDialogOpen(false);
                      setEditingBlogPost(null);
                      blogPostForm.reset();
                    }}
                    data-testid="button-cancel-blog"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    onClick={blogPostForm.handleSubmit(onBlogPostSubmit)}
                    disabled={createBlogPostMutation.isPending || updateBlogPostMutation.isPending}
                    data-testid="button-save-blog"
                  >
                    {createBlogPostMutation.isPending || updateBlogPostMutation.isPending
                      ? "Guardando..."
                      : "Guardar"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="content" className="space-y-6">
            {/* Content Filters and Create Button */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-end">
                  <div className="flex-1">
                    <label className="text-sm font-medium mb-2 block">Buscar</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar páginas..."
                        value={contentSearchQuery}
                        onChange={(e) => setContentSearchQuery(e.target.value)}
                        className="pl-9"
                        data-testid="input-search-content"
                      />
                    </div>
                  </div>
                  <div className="w-full md:w-48">
                    <label className="text-sm font-medium mb-2 block">Estado</label>
                    <Select value={contentStatusFilter} onValueChange={setContentStatusFilter}>
                      <SelectTrigger data-testid="select-content-status-filter">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleCreateContentPage}
                    className="gap-2"
                    data-testid="button-create-content-page"
                  >
                    <Plus className="w-4 h-4" />
                    Crear Página
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Content Pages Table */}
            <Card>
              <CardHeader>
                <CardTitle>Páginas de Contenido</CardTitle>
                <CardDescription>
                  {filteredContentPages.length} página(s) encontrada(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingContentPages ? (
                  <p className="text-muted-foreground text-center py-8">Cargando páginas...</p>
                ) : (
                  <>
                    {filteredContentPages.length === 0 && (
                      <div className="text-center py-8 space-y-4">
                        <p className="text-muted-foreground">No se encontraron páginas</p>
                        <p className="text-sm text-muted-foreground">
                          Sugerencia: Crea páginas como <span className="font-mono">metodologia</span>,{" "}
                          <span className="font-mono">sobre-unisam</span>,{" "}
                          <span className="font-mono">hero</span>
                        </p>
                      </div>
                    )}
                    {filteredContentPages.length > 0 && (
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Título</TableHead>
                              <TableHead>Slug</TableHead>
                              <TableHead>Subtítulo</TableHead>
                              <TableHead>Estado</TableHead>
                              <TableHead>Última Actualización</TableHead>
                              <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredContentPages.map((page) => (
                              <TableRow key={page.id} data-testid={`row-content-page-${page.id}`}>
                                <TableCell className="font-semibold">{page.title}</TableCell>
                                <TableCell className="font-mono text-sm">{page.slug}</TableCell>
                                <TableCell>{page.subtitle || "-"}</TableCell>
                                <TableCell>
                                  <Badge variant={getStatusBadgeVariant(page.status)}>
                                    {page.status}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                  {format(new Date(page.updatedAt), "dd/MM/yyyy HH:mm")}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleEditContentPage(page)}
                                      data-testid={`button-edit-content-${page.id}`}
                                      className="gap-1"
                                    >
                                      <Edit className="w-3 h-3" />
                                      Editar
                                    </Button>
                                    {page.status !== "archived" && (
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleArchiveContentPage(page.id)}
                                        data-testid={`button-archive-content-${page.id}`}
                                        className="gap-1"
                                      >
                                        <Archive className="w-3 h-3" />
                                        Archivar
                                      </Button>
                                    )}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            {/* Content Page Create/Edit Dialog */}
            <Dialog open={isContentDialogOpen} onOpenChange={setIsContentDialogOpen}>
              <DialogContent className="max-w-4xl max-h-[90vh]">
                <DialogHeader>
                  <DialogTitle>
                    {editingContentPage ? "Editar Página" : "Crear Nueva Página"}
                  </DialogTitle>
                  <DialogDescription>
                    {editingContentPage
                      ? "Modifica la información de la página"
                      : "Completa los datos de la nueva página"}
                  </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-[calc(90vh-200px)] pr-4">
                  <Form {...contentPageForm}>
                    <form onSubmit={contentPageForm.handleSubmit(onContentPageSubmit)} className="space-y-6">
                      {/* Información */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Información</h3>
                        <FormField
                          control={contentPageForm.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Título *</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Título de la página" data-testid="input-content-title" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={contentPageForm.control}
                          name="slug"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Slug *</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="metodologia, sobre-unisam, hero, faqs" data-testid="input-content-slug" />
                              </FormControl>
                              <FormDescription>Sugerencias: metodologia, sobre-unisam, hero, faqs</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={contentPageForm.control}
                          name="subtitle"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Subtítulo</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Subtítulo de la página" data-testid="input-content-subtitle" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={contentPageForm.control}
                          name="bodyMdx"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Contenido *</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={15} placeholder="Contenido en formato MDX..." data-testid="textarea-content-body" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Hero y CTA */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Hero y CTA</h3>
                        <FormField
                          control={contentPageForm.control}
                          name="heroImage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Imagen Hero</FormLabel>
                              <FormControl>
                                <Input {...field} type="url" placeholder="https://ejemplo.com/hero.jpg" data-testid="input-content-hero-image" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={contentPageForm.control}
                          name="ctaText"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Texto CTA</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Descubre tu universidad" data-testid="input-content-cta-text" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={contentPageForm.control}
                          name="ctaLink"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Enlace CTA</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="/test" data-testid="input-content-cta-link" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* SEO */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">SEO</h3>
                        <FormField
                          control={contentPageForm.control}
                          name="seoTitle"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Título SEO</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Título para motores de búsqueda" data-testid="input-content-seo-title" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={contentPageForm.control}
                          name="seoDescription"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Descripción SEO</FormLabel>
                              <FormControl>
                                <Textarea {...field} rows={2} placeholder="Descripción para motores de búsqueda" data-testid="textarea-content-seo-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={contentPageForm.control}
                          name="ogImage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Imagen OG</FormLabel>
                              <FormControl>
                                <Input {...field} type="url" placeholder="https://ejemplo.com/og-image.jpg" data-testid="input-content-og-image" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Publicación */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Publicación</h3>
                        <FormField
                          control={contentPageForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Estado</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-content-status">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="draft">Draft</SelectItem>
                                  <SelectItem value="published">Published</SelectItem>
                                  <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={contentPageForm.control}
                          name="publishAt"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Programar Publicación</FormLabel>
                              <FormControl>
                                <Input {...field} type="datetime-local" data-testid="input-content-publish-at" />
                              </FormControl>
                              <FormDescription>Opcional: programa cuándo se publicará</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </form>
                  </Form>
                </ScrollArea>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsContentDialogOpen(false);
                      setEditingContentPage(null);
                      contentPageForm.reset();
                    }}
                    data-testid="button-cancel-content"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    onClick={contentPageForm.handleSubmit(onContentPageSubmit)}
                    disabled={createContentPageMutation.isPending || updateContentPageMutation.isPending}
                    data-testid="button-save-content"
                  >
                    {createContentPageMutation.isPending || updateContentPageMutation.isPending
                      ? "Guardando..."
                      : "Guardar"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>
        </Tabs>
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
        title={deleteDialog.type === "university" ? "Eliminar Universidad" : "Eliminar Usuario"}
        description={
          deleteDialog.type === "university"
            ? "Vas a eliminar permanentemente esta universidad de la base de datos."
            : "Vas a eliminar permanentemente este usuario y todos sus datos de la base de datos."
        }
        itemName={deleteDialog.name}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
