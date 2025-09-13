import React from 'react'

const skills = ['React', 'Node.js', 'Express', 'MongoDB', 'Docker', 'Linux', 'C++', 'Git']

const Skills = () => {
  return (
    <section id="skills" className="max-w-6xl mx-auto px-6 py-20">
      

      <div className="flex flex-wrap gap-3">
        {skills.map((skill) => (
          <span
            key={skill}
            className="border border-[#3B82F6] rounded-none bg-[#0F1419] px-4 py-2 font-mono text-sm text-[#E6EDF3]"
          >
            {skill}
          </span>
        ))}
      </div>
    </section>
  )
}

export default Skills
