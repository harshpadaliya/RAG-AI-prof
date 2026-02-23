'use client';

import Link from 'next/link';
import { FileText, MessageSquare, GraduationCap, Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useDocuments } from '@/lib/hooks/useDocuments';
import { useExams } from '@/lib/hooks/useExams';

export default function DashboardPage() {
  const { data: docsData } = useDocuments();
  const { data: examsData } = useExams();

  const docCount = docsData?.documents?.length ?? 0;
  const readyDocs = docsData?.documents?.filter((d) => d.status === 'completed').length ?? 0;
  const examCount = examsData?.exams?.length ?? 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to your AI-powered learning assistant</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{docCount}</div>
            <p className="text-xs text-muted-foreground">{readyDocs} ready for Q&A</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Chat</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Ready</div>
            <p className="text-xs text-muted-foreground">Ask questions about your materials</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Practice Exams</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{examCount}</div>
            <p className="text-xs text-muted-foreground">Exams generated</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/materials/upload">
            <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
              <CardHeader>
                <Upload className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-base">Upload Materials</CardTitle>
                <CardDescription>
                  Upload PDFs, DOCX, or TXT files from your course
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link href="/chat">
            <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
              <CardHeader>
                <MessageSquare className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-base">Ask AI Professor</CardTitle>
                <CardDescription>
                  Get instant answers from your course materials
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link href="/exams/generate">
            <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
              <CardHeader>
                <GraduationCap className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-base">Generate Exam</CardTitle>
                <CardDescription>
                  Create practice exams to test your knowledge
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
