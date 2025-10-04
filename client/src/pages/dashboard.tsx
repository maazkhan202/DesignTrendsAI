import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import FileUpload from "@/components/FileUpload";
import QuickStats from "@/components/QuickStats";
import KeyInsights from "@/components/KeyInsights";
import TrendChart from "@/components/TrendChart";
import DistributionChart from "@/components/DistributionChart";
import ColorTrends from "@/components/ColorTrends";
import Timeline from "@/components/Timeline";
import ExportSection from "@/components/ExportSection";
import BottomNavigation from "@/components/BottomNavigation";
import { Dataset, Insight } from "@shared/schema";
import { MoreVertical } from "lucide-react";

export default function Dashboard() {
  const [currentDataset, setCurrentDataset] = useState<Dataset | null>(null);
  const [activeNav, setActiveNav] = useState("home");

  const { data: datasets, isLoading: datasetsLoading } = useQuery<Dataset[]>({
    queryKey: ['/api/datasets'],
  });

  const { data: insights, isLoading: insightsLoading } = useQuery<Insight[]>({
    queryKey: ['/api/insights'],
  });

  // Use the most recent dataset if available
  useEffect(() => {
    if (datasets && datasets.length > 0 && !currentDataset) {
      setCurrentDataset(datasets[0]);
    }
  }, [datasets, currentDataset]);

  const handleFileUploaded = (dataset: Dataset) => {
    setCurrentDataset(dataset);
  };

  // Add intersection observer for smooth animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-slide-up');
        }
      });
    }, observerOptions);

    document.querySelectorAll('section').forEach(section => {
      observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border backdrop-blur-sm bg-card/95">
        <div className="px-4 py-3 flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <i className="fas fa-chart-line text-white text-sm"></i>
            </div>
            <h1 className="text-lg font-semibold gradient-text">DataLens</h1>
          </div>
          <button 
            className="w-10 h-10 rounded-lg hover:bg-muted flex items-center justify-center transition-colors"
            data-testid="button-menu"
          >
            <MoreVertical className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6 max-w-7xl mx-auto safe-bottom">
        {/* Welcome Section */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Discover Your Data</h2>
          <p className="text-muted-foreground">Upload your data and uncover insights instantly</p>
        </section>

        {/* File Upload Section */}
        <section className="mb-8">
          <FileUpload onFileUploaded={handleFileUploaded} />
        </section>

        {/* Show analysis results if we have data */}
        {currentDataset && (
          <>
            {/* Quick Stats */}
            <section className="mb-8">
              <QuickStats dataset={currentDataset} />
            </section>

            {/* Key Insights */}
            <section className="mb-8">
              <KeyInsights 
                insights={insights || []} 
                isLoading={insightsLoading}
                datasetId={currentDataset.id}
              />
            </section>

            {/* Trend Analysis */}
            <section className="mb-8">
              <TrendChart datasetId={currentDataset.id} />
            </section>

            {/* Distribution */}
            <section className="mb-8">
              <DistributionChart dataset={currentDataset} />
            </section>

            {/* Color Trends */}
            <section className="mb-8">
              <ColorTrends dataset={currentDataset} />
            </section>

            {/* Timeline */}
            <section className="mb-8">
              <Timeline datasets={datasets || []} />
            </section>

            {/* Export Section */}
            <section className="mb-8">
              <ExportSection dataset={currentDataset} />
            </section>
          </>
        )}

        {/* Empty State */}
        {!currentDataset && !datasetsLoading && (!datasets || datasets.length === 0) && (
          <div className="text-center py-12">
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
              <i className="fas fa-chart-line text-4xl text-muted-foreground"></i>
            </div>
            <h3 className="text-xl font-semibold mb-2">No Data Yet</h3>
            <p className="text-muted-foreground mb-6">Upload your first dataset to start discovering insights</p>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNavigation activeTab={activeNav} onTabChange={setActiveNav} />
    </div>
  );
}
