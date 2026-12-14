#!/usr/bin/env bash
# API Testing & Verification Examples (cURL)

BASE_URL="http://localhost:3000/api/internships"

echo "1. List internships with pagination (page 1, limit 3)"
curl -s "$BASE_URL?page=1&limit=3" | json_pp || curl -s "$BASE_URL?page=1&limit=3"
echo -e "\n"

echo "2. Filter internships by domain and search keyword"
curl -s "$BASE_URL?domain=Engineering&search=React"
echo -e "\n"

echo "3. Get single internship detail (ID = 1)"
curl -s "$BASE_URL/1"
echo -e "\n"

echo "4. Create a new internship (201 Created)"
curl -s -X POST "$BASE_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "DevOps Intern",
    "company": "CloudNative Labs",
    "domain": "Engineering",
    "work_type": "Remote",
    "location": "Bengaluru, India",
    "stipend": "₹35,000 / month",
    "duration": "6 Months",
    "skills": ["Linux", "Docker", "GitHub Actions"],
    "description": "Assist in maintaining CI/CD pipelines and containerized cloud deployments."
  }'
echo -e "\n"

echo "5. Test validation error (400 Bad Request)"
curl -s -X POST "$BASE_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "A",
    "work_type": "InvalidType"
  }'
echo -e "\n"

echo "6. Update an internship (200 OK)"
curl -s -X PUT "$BASE_URL/1" \
  -H "Content-Type: application/json" \
  -d '{
    "stipend": "₹42,000 / month"
  }'
echo -e "\n"

echo "7. Delete an internship (200 OK)"
curl -s -X DELETE "$BASE_URL/2"
echo -e "\n"
