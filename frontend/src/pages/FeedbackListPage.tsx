import { useFeedbackList } from "@/hooks/useFeedback";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FeedbackListPage() {
  const { data: items, isLoading, error } = useFeedbackList();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <p className="text-muted-foreground">Loading feedback...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <p className="text-destructive">
          Failed to load feedback. Please try again later.
        </p>
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <p className="text-muted-foreground">No feedback yet.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-8 text-center">
          Feedback
        </h1>
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {item.email || "Anonymous"}
                  </CardTitle>
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{item.message}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
