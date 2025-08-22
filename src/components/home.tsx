import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TradingChart from "./TradingChart";
import SignalPanel from "./SignalPanel";
import ControlPanel from "./ControlPanel";
import { CandleData } from "@/services/apiService";

interface HomeProps {
  // Props can be added here if needed
}

const Home: React.FC<HomeProps> = () => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>("EURUSD");
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>("1h");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [marketData, setMarketData] = useState<CandleData[]>([]);
  const [accountBalance] = useState<number>(10000); // Default account balance

  const handleSymbolChange = (symbol: string) => {
    setSelectedSymbol(symbol);
    setIsAnalyzing(true);
  };

  const handleTimeframeChange = (timeframe: string) => {
    setSelectedTimeframe(timeframe);
    setIsAnalyzing(true);
  };

  const handleAnalyzeClick = () => {
    setIsAnalyzing(true);
    // The TradingChart component will handle the data fetching
  };

  const handleDataUpdate = (data: CandleData[]) => {
    setMarketData(data);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-card p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">FRIT Trading Bot</h1>
          <nav className="flex space-x-4">
            <a href="#" className="text-primary hover:underline">
              Dashboard
            </a>
            <a href="#" className="text-muted-foreground hover:text-primary">
              Watchlist
            </a>
            <a href="#" className="text-muted-foreground hover:text-primary">
              Settings
            </a>
          </nav>
        </div>
      </header>

      {/* Control Panel */}
      <ControlPanel
        selectedSymbol={selectedSymbol}
        selectedTimeframe={selectedTimeframe}
        onSymbolChange={handleSymbolChange}
        onTimeframeChange={handleTimeframeChange}
        onAnalysisTrigger={handleAnalyzeClick}
      />

      {/* Main Content */}
      <div className="container mx-auto flex-grow p-4 flex flex-col lg:flex-row gap-4">
        {/* Left side - Chart */}
        <div className="lg:w-2/3">
          <Card className="h-full">
            <CardContent className="p-4 h-full">
              <TradingChart
                symbol={selectedSymbol}
                timeframe={selectedTimeframe}
                onDataUpdate={handleDataUpdate}
              />
            </CardContent>
          </Card>
        </div>

        {/* Right side - Signal Panel */}
        <div className="lg:w-1/3">
          <Card className="h-full">
            <CardContent className="p-4 h-full">
              <Tabs defaultValue="summary" className="h-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="summary">Summary</TabsTrigger>
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                </TabsList>
                <TabsContent
                  value="summary"
                  className="h-[calc(100%-40px)] overflow-auto"
                >
                  <SignalPanel
                    symbol={selectedSymbol}
                    timeframe={selectedTimeframe}
                    marketData={marketData}
                    isLoading={isAnalyzing}
                    accountBalance={accountBalance}
                  />
                </TabsContent>
                <TabsContent
                  value="details"
                  className="h-[calc(100%-40px)] overflow-auto"
                >
                  <div className="p-4 space-y-4">
                    <h3 className="text-lg font-medium">Detailed Analysis</h3>
                    <p className="text-muted-foreground">
                      Detailed breakdown of all analytical engines and their
                      outputs would appear here.
                    </p>
                  </div>
                </TabsContent>
                <TabsContent
                  value="history"
                  className="h-[calc(100%-40px)] overflow-auto"
                >
                  <div className="p-4 space-y-4">
                    <h3 className="text-lg font-medium">Signal History</h3>
                    <p className="text-muted-foreground">
                      Historical signals and performance metrics would be
                      displayed here.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t bg-card p-4 mt-auto">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>
            FRIT Trading Bot &copy; {new Date().getFullYear()} - Advanced
            Trading Analysis Platform
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
