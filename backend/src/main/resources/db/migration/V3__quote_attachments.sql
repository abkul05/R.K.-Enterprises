ALTER TABLE quote_requests ADD COLUMN attachment_filename VARCHAR(255);
ALTER TABLE quote_requests ADD COLUMN attachment_content_type VARCHAR(100);
ALTER TABLE quote_requests ADD COLUMN attachment_path VARCHAR(500);
