import React from 'react'
import { useEffect, useState } from 'react'


const AdminPage = () => {
  const [contactMess, setContactMess] = useState([]);

  const fetchContact = async () =>{
    let res = await fetch('http://localhost:3000/api/contact')
    let data = await res.json();
    setContactMess(data);
  }


  useEffect(() => {
    fetchContact();
  }, []);

  const timeAgo = (createdAt) => {
    let now = new Date();
    let past = new Date(createdAt);
    let ago = Math.floor((now - past) / 1000);
    if (ago < 60) return `${ago} sec ago`;
    const min = Math.floor(ago / 60);
    if (min < 60) return `${min} min ago`;
    const hours = Math.floor(min / 60);
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    if (days <= 30) return `${days} days ago`;
    if (days > 30) return 'old';
  }

  const [projects, setprojects] = useState([]);
  const [projectForm, setprojectForm] = useState({
    name : '',
    discreption : '',
    github : '',
    docker : '',
    live : ''
  });

  const handleChange = async (e) => {
    const { name, value } = e.target;
    setprojectForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    await fetch('http://localhost:3000/api/project', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(projectForm),
    });
    setprojectForm({
      name: '',
      discreption: '',
      github: '',
      docker: '',
      live: ''
    });
    fetchProjects();
  };
  const fetchProjects = async () => {
    let res = await fetch('http://localhost:3000/api/project')
    let data = await res.json();
    setprojects(data);
  }
  useEffect(() => {
    fetchProjects();
  }, [])
  
  
  return (
    <div className="min-h-screen bg-[#121212] text-[#EDE8D0]">

      {/* ── Header / Topbar ── */}
      

      {/* ── Two-Column: Add Project + Contact Messages ── */}
      

      {/* ── Manage Projects (full-width) ── */}
      

    </div>
  )
}

export default AdminPage
