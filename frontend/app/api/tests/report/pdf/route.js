import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

export async function POST(request) {
    try {
        const body = await request.json();

        const response = await fetch(`${BACKEND_URL}/api/tests/report/pdf`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const data = await response.json();
            return NextResponse.json(
                { error: data.error || 'PDF generation failed' },
                { status: response.status }
            );
        }

        // Return PDF as blob
        const blob = await response.blob();
        return new NextResponse(blob, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': 'attachment; filename="benchmark-report.pdf"',
            },
        });
    } catch (error) {
        console.error('PDF generation error:', error);
        return NextResponse.json(
            { error: 'Failed to generate PDF' },
            { status: 500 }
        );
    }
}
