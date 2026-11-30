-- DEMONSTRATION DATA ONLY. Never run in an official production project.
do $$
begin
  if current_setting('app.demo_seed_enabled', true) is distinct from 'true' then
    raise exception 'Set app.demo_seed_enabled=true explicitly before loading fictional demonstration data';
  end if;
end $$;

insert into public.certificates (certificate_id, qr_token_hash, candidate_name, candidate_email, designation, department, internship_start, internship_end, issue_date, status, delivery_status, internal_notes)
values
('BT-DEMO-2026-8K4M-7X2P-9R5D', encode(digest('demo-active-8k4m','sha256'),'hex'), 'Aarav Mehta', 'candidate1@example.com', 'AI/ML Intern', 'Artificial Intelligence', '2026-01-05','2026-03-31','2026-04-05','active','not_requested','Fictional demonstration record.'),
('BT-DEMO-2026-3N7Q-6T2W-4K8P', encode(digest('demo-active-3n7q','sha256'),'hex'), 'Diya Sharma', 'candidate2@example.com', 'Software Development Intern', 'Engineering', '2026-02-02','2026-05-01','2026-05-08','active','sent','Fictional demonstration record.'),
('BT-DEMO-2026-5H9R-2M6X-7C4N', encode(digest('demo-active-5h9r','sha256'),'hex'), 'Kabir Joshi', 'candidate3@example.com', 'Web Development Intern', 'Digital Engineering', '2026-04-01','2026-06-30','2026-07-05','active','not_requested','Fictional demonstration record.'),
('BT-DEMO-2026-6P2D-8V5K-3M7Q', encode(digest('demo-active-6p2d','sha256'),'hex'), 'Anaya Iyer', 'candidate4@example.com', 'Data Science Intern', 'Data & Analytics', '2026-05-04','2026-07-31','2026-08-05','active','sent','Fictional demonstration record.'),
('BT-DEMO-2026-9W3F-4J7R-2N6X', encode(digest('demo-active-9w3f','sha256'),'hex'), 'Vivaan Rao', 'candidate5@example.com', 'UI/UX Design Intern', 'Design', '2026-06-01','2026-08-28','2026-09-03','active','not_requested','Fictional demonstration record.'),
('BT-DEMO-2026-2X8M-5Q4H-9T3K', encode(digest('demo-active-2x8m','sha256'),'hex'), 'Ishita Nair', 'candidate6@example.com', 'Business Development Intern', 'Business Development', '2026-07-06','2026-09-30','2026-10-05','active','not_requested','Fictional demonstration record.'),
('BT-DEMO-2025-4R7K-9M2P-6H3W', encode(digest('demo-active-4r7k','sha256'),'hex'), 'Reyansh Das', 'candidate7@example.com', 'Cloud Engineering Intern', 'Cloud Services', '2025-09-01','2025-11-28','2025-12-03','active','sent','Fictional demonstration record.'),
('BT-DEMO-2025-7C3N-5V8Q-2K9D', encode(digest('demo-active-7c3n','sha256'),'hex'), 'Myra Kapoor', 'candidate8@example.com', 'Quality Assurance Intern', 'Quality Engineering', '2025-10-01','2025-12-31','2026-01-06','active','not_requested','Fictional demonstration record.'),
('BT-DEMO-2026-4D8J-6P2R-7M5X', encode(digest('demo-revoked-4d8j','sha256'),'hex'), 'Arjun Sen', 'candidate9@example.com', 'Software Development Intern', 'Engineering', '2026-01-12','2026-04-10','2026-04-15','revoked','not_requested','Fictional demonstration record.'),
('BT-DEMO-2026-3V9K-7N4Q-5H2M', encode(digest('demo-revoked-3v9k','sha256'),'hex'), 'Sara Khan', 'candidate10@example.com', 'Data Science Intern', 'Data & Analytics', '2026-03-02','2026-05-29','2026-06-04','revoked','not_requested','Fictional demonstration record.'),
('BT-DEMO-2025-8Q2T-4X7C-9P3R', encode(digest('demo-revoked-8q2t','sha256'),'hex'), 'Advait Bose', 'candidate11@example.com', 'Web Development Intern', 'Digital Engineering', '2025-08-04','2025-10-31','2025-11-05','revoked','not_requested','Fictional demonstration record.'),
('BT-DEMO-2026-5M3H-8R6W-2D7K', encode(digest('demo-draft-5m3h','sha256'),'hex'), 'Navya Pillai', 'candidate12@example.com', 'AI/ML Intern', 'Artificial Intelligence', '2026-09-01','2026-11-30','2026-12-05','draft','not_requested','Fictional demonstration record.'),
('BT-DEMO-2026-7T4P-2K9N-6X3Q', encode(digest('demo-draft-7t4p','sha256'),'hex'), 'Rohan Malhotra', 'candidate13@example.com', 'UI/UX Design Intern', 'Design', '2026-10-05','2027-01-01','2027-01-08','draft','not_requested','Fictional demonstration record.'),
('BT-DEMO-2026-2N6X-9C3M-4V8R', encode(digest('demo-draft-2n6x','sha256'),'hex'), 'Tara Menon', 'candidate14@example.com', 'Business Development Intern', 'Business Development', '2026-11-02','2027-01-29','2027-02-05','draft','not_requested','Fictional demonstration record.'),
('BT-DEMO-2026-6H2W-3Q8D-5K9P', encode(digest('demo-draft-6h2w','sha256'),'hex'), 'Yuvan Roy', 'candidate15@example.com', 'Cybersecurity Intern', 'Security', '2026-11-16','2027-02-12','2027-02-18','draft','not_requested','Fictional demonstration record.')
on conflict (certificate_id) do nothing;

insert into public.verification_logs(certificate_id, lookup_method, outcome, lookup_fingerprint, created_at)
select id, 'certificate_id', case status when 'active' then 'verified' else 'revoked' end, encode(digest(certificate_id,'sha256'),'hex'), now() - (row_number() over(order by issue_date) || ' hours')::interval
from public.certificates where certificate_id like 'BT-DEMO-%' and status in ('active','revoked');

insert into public.verification_logs(certificate_id, lookup_method, outcome, lookup_fingerprint, created_at)
values (null, 'certificate_id', 'not_found', encode(digest('BT-DEMO-INVALID','sha256'),'hex'), now() - interval '30 minutes');
