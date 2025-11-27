import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Database, MessageSquare, Zap, Shield, Code, BarChart3 } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
              Welcome to <span className="text-primary">AfzlAI</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Your intelligent RDBMS assistant for PostgreSQL. Query, analyze, and manage your database with natural language.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Link href="/chat">
              <Button size="lg" className="text-lg px-8 py-6">
                Let&apos;s Start
                <MessageSquare className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="border-t bg-muted/30 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Platform Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Database className="h-8 w-8" />}
              title="Database Management"
              description="List schemas, tables, and columns. Inspect your database structure with ease."
            />
            <FeatureCard
              icon={<Code className="h-8 w-8" />}
              title="SQL Queries"
              description="Run read-only SQL queries safely. Get insights from your data instantly."
            />
            <FeatureCard
              icon={<BarChart3 className="h-8 w-8" />}
              title="Data Analytics"
              description="Analyze your data with efficient queries. Visualize results in beautiful charts."
            />
            <FeatureCard
              icon={<Zap className="h-8 w-8" />}
              title="Fast & Efficient"
              description="Optimized queries with CTEs and smart indexing. Get results in seconds."
            />
            <FeatureCard
              icon={<Shield className="h-8 w-8" />}
              title="Safe Operations"
              description="Write operations require confirmation. Your data is protected by design."
            />
            <FeatureCard
              icon={<MessageSquare className="h-8 w-8" />}
              title="Natural Language"
              description="Ask questions in plain English. No SQL knowledge required to get started."
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="max-w-6xl mx-auto text-center text-muted-foreground">
          <p>Powered by AI • Built for PostgreSQL • Made with ❤️</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ 
  icon, 
  title, 
  description 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
}) {
  return (
    <div className="bg-card border rounded-lg p-6 space-y-3 hover:shadow-lg transition-shadow">
      <div className="text-primary">{icon}</div>
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
