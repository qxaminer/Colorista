import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, Palette, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <main className="container mx-auto px-4 py-8 md:py-16 max-w-7xl">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Colorista
            </h1>
            <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              AI-powered color matching for artists. Match colors from artwork to your personal pencil collection.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-12 px-4 sm:px-0">
            <Card className="border-2 hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
              <CardHeader className="text-center">
                <div className="mx-auto w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
                  <Camera className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <CardTitle className="text-2xl">Step 1: Upload Pencils</CardTitle>
                <CardDescription className="text-base">
                  Take a photo of your colored pencil collection to build your personal color database
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/upload-pencils">
                  <Button size="lg" className="w-full bg-blue-600 hover:bg-blue-700 text-white min-w-0">
                    <span className="truncate">Upload Pencils</span>
                    <ArrowRight className="ml-2 w-4 h-4 flex-shrink-0" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-green-200 dark:hover:border-green-800 transition-colors">
              <CardHeader className="text-center">
                <div className="mx-auto w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-4">
                  <Palette className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <CardTitle className="text-2xl">Step 2: Analyze Artwork</CardTitle>
                <CardDescription className="text-base">
                  Upload reference artwork to get personalized pencil recommendations and color guidance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/analyze-artwork">
                  <Button size="lg" variant="outline" className="w-full border-green-600 text-green-600 hover:bg-green-50 dark:hover:bg-green-950 min-w-0">
                    <span className="truncate">Analyze Artwork</span>
                    <ArrowRight className="ml-2 w-4 h-4 flex-shrink-0" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          <div className="mt-16 bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg border border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-6">
              How It Works
            </h2>
            <div className="grid md:grid-cols-3 gap-6 text-left">
              <div className="space-y-3">
                <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                  1
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">Catalog Your Collection</h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm">
                  Upload a photo of your colored pencils. Our AI identifies each pencil and builds your personal color database.
                </p>
              </div>
              <div className="space-y-3">
                <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-semibold">
                  2
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">Upload Reference Art</h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm">
                  Take a photo or upload an image of artwork you want to recreate. We analyze the dominant colors.
                </p>
              </div>
              <div className="space-y-3">
                <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-semibold">
                  3
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">Get Perfect Matches</h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm">
                  Receive ranked recommendations of your pencils that best match the artwork colors, with visual guidance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
