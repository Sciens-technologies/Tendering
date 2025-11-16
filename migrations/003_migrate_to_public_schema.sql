-- Migrate tables from tender_management schema to public schema
-- This allows the application user to access tables without special permissions

-- Create tables in public schema
CREATE TABLE IF NOT EXISTS public.tenders (
    tender_id SERIAL PRIMARY KEY,
    tender_title VARCHAR(255) NOT NULL,
    tender_reference_no VARCHAR(50) UNIQUE NOT NULL DEFAULT CONCAT('TND-', floor(EXTRACT(EPOCH FROM NOW()))::TEXT),
    description TEXT,
    tender_type VARCHAR(50) CHECK (tender_type IN ('Goods', 'Services', 'Works')),
    selection_method VARCHAR(50) CHECK (selection_method IN ('L1', 'QCBS', 'Item wise L1')) NOT NULL,
    
    -- Selection Method Specific
    pre_qualification BOOLEAN,
    minimum_technical_score NUMERIC(5,2),
    technical_weightage NUMERIC(5,2),
    financial_weightage NUMERIC(5,2),
    qcb_score_formula TEXT,
    
    department VARCHAR(255),
    division VARCHAR(255),
    tender_category VARCHAR(50) CHECK (tender_category IN ('Open', 'Limited', 'Single')),
    tender_validity_days INT,
    
    -- Key Dates
    publication_date TIMESTAMP DEFAULT NOW(),
    prebid_query_submission TIMESTAMP,
    bid_submission_end TIMESTAMP,
    prebid_meeting_required BOOLEAN DEFAULT FALSE,
    prebid_meeting_datetime TIMESTAMP,
    prebid_meeting_location VARCHAR(255),
    bid_opening_datetime TIMESTAMP,
    
    -- Eligibility & Fee Details
    emd_required BOOLEAN DEFAULT FALSE,
    emd_amount NUMERIC(12,2),
    emd_exemption_allowed BOOLEAN DEFAULT FALSE,
    emd_submission_mode VARCHAR(50) DEFAULT 'Online',
    tender_fee NUMERIC(12,2),
    tender_fee_payment_mode VARCHAR(50) CHECK (tender_fee_payment_mode IN ('Online', 'Offline')),
    performance_security_percent NUMERIC(5,2),
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create tender_documents table in public schema
CREATE TABLE IF NOT EXISTS public.tender_documents (
    document_id SERIAL PRIMARY KEY,
    tender_id INT NOT NULL REFERENCES public.tenders(tender_id) ON DELETE CASCADE,
    document_type VARCHAR(100) CHECK (
        document_type IN (
            'Tender Document',
            'Technical Specification',
            'BOQ Format',
            'Terms & Conditions',
            'Draft Contract',
            'Additional Supporting Document'
        )
    ),
    file_name VARCHAR(255),
    file_path TEXT NOT NULL,
    file_size NUMERIC(10,2),
    mime_type VARCHAR(100),
    uploaded_by VARCHAR(255),
    uploaded_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tenders_tender_type ON public.tenders(tender_type);
CREATE INDEX IF NOT EXISTS idx_tenders_selection_method ON public.tenders(selection_method);
CREATE INDEX IF NOT EXISTS idx_tenders_tender_category ON public.tenders(tender_category);
CREATE INDEX IF NOT EXISTS idx_tenders_department ON public.tenders(department);
CREATE INDEX IF NOT EXISTS idx_tenders_created_at ON public.tenders(created_at);
CREATE INDEX IF NOT EXISTS idx_tender_documents_tender_id ON public.tender_documents(tender_id);
CREATE INDEX IF NOT EXISTS idx_tender_documents_document_type ON public.tender_documents(document_type);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop trigger if exists, then create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_tenders_updated_at ON public.tenders;
CREATE TRIGGER update_tenders_updated_at BEFORE UPDATE ON public.tenders
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();



