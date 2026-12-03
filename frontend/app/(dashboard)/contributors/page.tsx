'use client';

import React, { useState } from 'react';
import DepartmentSection from '@/components/contributors/DepartmentSection';
import { Contributor } from '@/components/contributors/ContributorCard';
import { Layers, Users } from 'lucide-react';

interface DepartmentData {
  id: string;
  badge: string;
  name: string;
  badgeBgColor?: string;
  badgeTextColor?: string;
  leader: Contributor;
  members: Contributor[];
}

export default function ContributorsPage() {
  const [selectedDept, setSelectedDept] = useState<string>('all');

  // IT Department Data
  const itDepartment: DepartmentData = {
    id: 'it-department',
    badge: 'IT',
    name: 'IT Department',
    badgeBgColor: 'bg-blue-100 dark:bg-blue-950/70',
    badgeTextColor: 'text-blue-600 dark:text-blue-400',
    leader: {
      id: 'it-lead',
      name: 'Chamodya Devindi',
      role: 'IT Department Lead',
      description: 'The IT Department Lead is responsible for the smooth day-to-day operations of the IT department. They ensure that all systems and infrastructure are reliable, secure, and aligned with the overall goals of the Innovation Collaboration Hub. This role requires strong technical leadership and coordination skills to support the hub’s initiatives.',
      isLead: true,
      department: 'IT Department',
    },
    members: [
      {
        id: 'it-member-1',
        name: 'Nimesha Sewwandi',
        role: 'Systems Administrator',
        description: 'Manages user accounts, servers, and internal systems across the hub, ensuring uptime and smooth day-to-day IT operations.',
        department: 'IT Department',
      },
      {
        id: 'it-member-2',
        name: 'Santhusha Ravindu Herath',
        role: 'Support Engineer',
        description: 'Handles technical support requests and troubleshooting for hub members, resolving issues quickly to keep everyone productive.',
        department: 'IT Department',
      },
      {
        id: 'it-member-3',
        name: 'Vinuji Bandaranayake',
        role: 'Infrastructure Engineer',
        description: 'Maintains and improves the hubs servers, networked systems, and infrastructure, planning upgrades to support future growth.',
        department: 'IT Department',
      },
    ],
  };

  // AI & Data Science Department Data
  const aidsDepartment: DepartmentData = {
    id: 'aids-department',
    badge: 'AI/DS',
    name: 'AI & Data Science Department',
    badgeBgColor: 'bg-purple-100 dark:bg-purple-950/70',
    badgeTextColor: 'text-purple-600 dark:text-purple-400',
    leader: {
      id: 'aids-lead',
      name: 'Chathuka Pahasara',
      role: 'AI & Data Science Lead',
      description: 'Leads artificial intelligence research, machine learning integration, and data science strategy across the Innovation Collaboration Hub.',
      isLead: true,
      department: 'AI & Data Science Department',
    },
    members: [
      {
        id: 'aids-member-1',
        name: 'Adipa Udayanga',
        role: 'Machine Learning Engineer',
        description: 'Develops predictive models and recommendation algorithms for skill compatibility and team matching.',
        department: 'AI & Data Science Department',
      },
      {
        id: 'aids-member-2',
        name: 'Archana Panchali',
        role: 'Data Engineer',
        description: 'Builds scalable data pipelines, manages datasets, and ensures seamless data access for analytical models.',
        department: 'AI & Data Science Department',
      },
      {
        id: 'aids-member-3',
        name: 'Dinithi Yasasvi',
        role: 'AI Research Associate',
        description: 'Researches emerging AI frameworks and assists in integrating generative AI tools into hub workflows.',
        department: 'AI & Data Science Department',
      },
    ],
  };

  // Cyber Security Department Data
  const cyberDepartment: DepartmentData = {
    id: 'cyber-department',
    badge: 'Cyber Security',
    name: 'Cyber Security Department',
    badgeBgColor: 'bg-emerald-100 dark:bg-emerald-950/70',
    badgeTextColor: 'text-emerald-600 dark:text-emerald-400',
    leader: {
      id: 'cyber-lead',
      name: 'Vikum',
      role: 'Cyber Security Department Lead',
      description: 'Oversees threat modeling, application security audits, vulnerability assessments, and compliance standards across all hub systems.',
      isLead: true,
      department: 'Cyber Security Department',
    },
    members: [],
  };

  // Network Department Data
  const networkDepartment: DepartmentData = {
    id: 'network-department',
    badge: 'Network',
    name: 'Network Department',
    badgeBgColor: 'bg-cyan-100 dark:bg-cyan-950/70',
    badgeTextColor: 'text-cyan-600 dark:text-cyan-400',
    leader: {
      id: 'network-lead',
      name: 'Add Leader Name',
      role: 'Network Department Lead',
      description: 'Leads network architecture, routing protocols, firewall management, and connectivity infrastructure across the Innovation Collaboration Hub.',
      isLead: true,
      department: 'Network Department',
    },
    members: [
      {
        id: 'network-member-1',
        name: 'Kushan Dewmina',
        role: 'Network Engineer',
        description: 'Manages physical and virtual network switches, routers, and VPN gateways to guarantee high availability and throughput.',
        department: 'Network Department',
      },
    ],
  };

  const departments: DepartmentData[] = [itDepartment, aidsDepartment, cyberDepartment, networkDepartment];

  const pillDepartments = [
    { id: 'all', name: 'All Departments' },
    { id: 'it-department', name: 'IT Department' },
    { id: 'aids-department', name: 'AI & Data Science' },
    { id: 'cyber-department', name: 'Cyber Security' },
    { id: 'network-department', name: 'Network Department' },
  ];

  const filteredDepartments = selectedDept === 'all'
    ? departments
    : departments.filter((d) => d.id === selectedDept);

  const totalPeople = departments.reduce(
    (sum, d) => sum + (d.leader ? 1 : 0) + d.members.length,
    0
  );

  return (
    <div className="max-w-[1440px] mx-auto space-y-8 pb-12">
      {/* Co Hub Editorial Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-7 md:p-10 text-white shadow-md">
        <img
          src="/lion-watermark.png"
          alt=""
          aria-hidden="true"
          className="hidden sm:block absolute right-8 bottom-2 w-52 h-auto opacity-[0.13] pointer-events-none select-none"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-blue-200 tracking-wide">
              <Layers size={13} className="text-amber-300" />
              <span>INNOVATION COLLABORATION HUB — CONTRIBUTORS</span>
            </span>

            <h1 className="text-3xl md:text-4xl font-extrabold !text-white font-display tracking-tight leading-tight">
              The people behind the hub.
            </h1>

            <p className="text-sm md:text-base text-blue-100/85 leading-relaxed">
              Every department is led by one person and built by many — meet the teams designing, securing, and running Co Hub.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs text-center">
              <p className="text-lg font-extrabold !text-white leading-none">{departments.length}</p>
              <p className="text-[11px] text-blue-200 font-medium mt-1">Departments</p>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs text-center">
              <p className="text-lg font-extrabold !text-white leading-none flex items-center justify-center gap-1.5">
                <Users size={15} className="text-amber-300" />
                {totalPeople}
              </p>
              <p className="text-[11px] text-blue-200 font-medium mt-1">Contributors</p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        {pillDepartments.map((dept) => {
          const isSelected = selectedDept === dept.id;
          return (
            <button
              key={dept.id}
              type="button"
              onClick={() => setSelectedDept(dept.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer border ${
                isSelected
                  ? 'bg-[#0B1F44] text-white border-[#0B1F44] shadow-sm'
                  : 'bg-white text-[#0B1F44] border-slate-200/90 hover:border-[#2563EB] hover:text-[#2563EB] hover:-translate-y-0.5'
              }`}
            >
              {dept.name}
            </button>
          );
        })}
      </div>

      {/* Department Sections */}
      <div className="space-y-12">
        {filteredDepartments.map((dept) => (
          <DepartmentSection
            key={dept.id}
            id={dept.id}
            badge={dept.badge}
            name={dept.name}
            badgeBgColor={dept.badgeBgColor}
            badgeTextColor={dept.badgeTextColor}
            leader={dept.leader}
            members={dept.members}
          />
        ))}
      </div>
    </div>
  );
}
