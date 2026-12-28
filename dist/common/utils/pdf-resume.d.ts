export interface PdfResumeInput {
    id: string;
    applicantName: string;
    jobTitle: string;
    applicantPhone: string;
    applicantEmail: string;
    resumeName: string;
    status: string;
    createdAt: string;
    coverNote: string;
    extraSections?: Array<{
        heading: string;
        lines: string[];
    }>;
}
export declare function buildResumePdfDataUrl(input: PdfResumeInput): {
    dataUrl: string;
    size: number;
};
