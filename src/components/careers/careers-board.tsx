'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CAREER_DEPARTMENTS,
  VISION_PILLARS,
  type CareerJob,
} from '@/lib/careers-shared';
import '@/app/(public)/careers/careers.css';

interface Props {
  jobs: CareerJob[];
}

const JOBS_PER_PAGE = 6;

export function CareersBoard({ jobs }: Props) {
  const [activeTab, setActiveTab] = useState(0);
  const [titleQuery, setTitleQuery] = useState('');
  const [department, setDepartment] = useState('all');
  const [locationQuery, setLocationQuery] = useState('');
  const [page, setPage] = useState(1);

  const deptCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const job of jobs) {
      map.set(job.department, (map.get(job.department) ?? 0) + 1);
    }
    return map;
  }, [jobs]);

  const filtered = useMemo(() => {
    const t = titleQuery.trim().toLowerCase();
    const l = locationQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const okDept = department === 'all' || job.department === department;
      const okTitle = !t || job.title.toLowerCase().includes(t);
      const okLoc = !l || job.location.toLowerCase().includes(l);
      return okDept && okTitle && okLoc;
    });
  }, [jobs, titleQuery, department, locationQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / JOBS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visibleJobs = filtered.slice(
    (safePage - 1) * JOBS_PER_PAGE,
    safePage * JOBS_PER_PAGE
  );

  return (
    <div className="clx-car-page">
      <section className="clx-car-hero">
        <div className="clx-car-container">
          <h1 className="clx-car-hero-title">Find Your Role</h1>
          <a href="#jobs" className="clx-car-hero-cta">
            Explore Roles
          </a>
        </div>
      </section>

      <section className="clx-car-vision">
        <div className="clx-car-container">
          <h2 className="clx-car-vision-heading">Our Vision</h2>
          <p className="clx-car-vision-sub">
            Technology in Every Aspect. At Croloft, we build software and IT
            infrastructure from the ground up with clarity and ownership.
          </p>
          <div className="clx-car-vision-grid">
            <div className="clx-car-tab-list" role="tablist">
              {VISION_PILLARS.map((pillar, idx) => (
                <button
                  key={pillar.title}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === idx}
                  data-active={activeTab === idx}
                  className="clx-car-tab-btn"
                  onClick={() => setActiveTab(idx)}
                >
                  {pillar.title}
                </button>
              ))}
            </div>
            <div className="clx-car-tab-panel" role="tabpanel">
              {VISION_PILLARS[activeTab].paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="clx-car-split" aria-label="Workspace gallery">
        <img
          src="https://images.unsplash.com/photo-1455849318743-b2233052fcff?q=80&w=1200&auto=format&fit=crop"
          alt="Croloft engineering workspace"
        />
        <img
          src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=80&w=1200&auto=format&fit=crop"
          alt="Team collaboration studio"
        />
      </section>

      <section className="clx-car-banner">
        <p>
          Croloft, your gateway to practical engineering, applied AI, and
          real-world systems work.
        </p>
      </section>

      <section className="clx-car-culture">
        <div className="clx-car-container clx-car-culture-grid">
          <div>
            <h2>
              What It&apos;s Like
              <br />
              Working With Us
            </h2>
            <p>
              You are empowered to build IT solutions with direct ownership,
              honest technical feedback, and zero bureaucracy.
            </p>
            <p>
              Every application is reviewed manually by our team—no automated
              ATS filters.
            </p>
          </div>
          <div className="clx-car-stack">
            <img
              className="clx-car-stack-a"
              src="https://images.pexels.com/photos/2182981/pexels-photo-2182981.jpeg?auto=compress&cs=tinysrgb&w=900"
              alt="Croloft office space"
            />
            <img
              className="clx-car-stack-b"
              src="https://images.pexels.com/photos/8124222/pexels-photo-8124222.jpeg?auto=compress&cs=tinysrgb&w=900"
              alt="Team collaborating"
            />
            <img
              className="clx-car-stack-c"
              src="https://images.pexels.com/photos/3862627/pexels-photo-3862627.jpeg?auto=compress&cs=tinysrgb&w=700"
              alt="Architecture planning"
            />
          </div>
        </div>
      </section>

      <section id="jobs" className="clx-car-jobs">
        <div className="clx-car-container">
          <h2 className="clx-car-vision-heading">Join the Team.</h2>

          <div className="clx-car-filters">
            <div>
              <label htmlFor="car-title" className="clx-car-label">
                Job Title
              </label>
              <input
                id="car-title"
                type="search"
                className="clx-car-input"
                placeholder="e.g., Frontend Engineer"
                value={titleQuery}
                onChange={(e) => {
                  setTitleQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div>
              <label htmlFor="car-dept" className="clx-car-label">
                Department
              </label>
              <select
                id="car-dept"
                className="clx-car-select"
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All Departments ({jobs.length})</option>
                {CAREER_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept} ({deptCounts.get(dept) ?? 0})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="car-loc" className="clx-car-label">
                Location
              </label>
              <input
                id="car-loc"
                type="search"
                className="clx-car-input"
                placeholder="e.g., Phuthaditjhaba"
                value={locationQuery}
                onChange={(e) => {
                  setLocationQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          <div className="clx-car-count">
            Showing {filtered.length} open {filtered.length === 1 ? 'role' : 'roles'}
          </div>

          {visibleJobs.length === 0 ? (
            <p className="clx-car-count">No matching roles right now.</p>
          ) : (
            visibleJobs.map((job) => (
              <Link
                key={job.id}
                href={`/careers/${job.slug}`}
                className="clx-car-job-row"
              >
                <div>
                  <h3 className="clx-car-job-title">{job.title}</h3>
                  <div className="clx-car-job-meta">
                    {job.department} · {job.location} · {job.employment_type}
                  </div>
                </div>
                <span className="clx-car-apply-text">Apply Now →</span>
              </Link>
            ))
          )}

          {totalPages > 1 && (
            <div className="clx-car-pagination">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  data-active={safePage === num}
                  className="clx-car-page-btn"
                  onClick={() => setPage(num)}
                >
                  {num}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}