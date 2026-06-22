document.addEventListener('DOMContentLoaded',function(){
  const year = document.getElementById('year');
  if(year) year.textContent = new Date().getFullYear();

  const navToggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('nav');
  if(navToggle && nav){
    navToggle.addEventListener('click', ()=>{
      nav.classList.toggle('show');
    });
  }

  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if(form){
    form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      status.textContent = 'Sending…';
      const data = new FormData(form);
      // Basic client-side validation already handled by required attributes
      // For demo we'll POST to an example endpoint if provided; otherwise use mailto fallback
      try{
        const endpoint = form.getAttribute('action');
        if(endpoint){
          const res = await fetch(endpoint,{method:'POST',body:data});
          if(res.ok) status.textContent = 'Thanks — message sent!';
          else status.textContent = 'Failed to send — try again later.';
        } else {
          const name = data.get('name');
          const email = data.get('email');
          const message = data.get('message');
          const mailto = `mailto:you@example.com?subject=${encodeURIComponent('Portfolio contact from '+name)}&body=${encodeURIComponent(message+'\n\nFrom: '+email)}`;
          // open email client in a non-blocking way
          window.open(mailto,'_self');
          status.textContent = 'Opening email client…';
        }
      }catch(err){
        console.error(err);
        status.textContent = 'Error sending message.';
      }
    });
  }
});

/* Projects management: store project list in localStorage and render on index */
const PROJECTS_KEY = 'portfolio_projects_v1';

function defaultProjects(){
  return [
    {id:1, title:'Project One', desc:'Single-page app demonstrating responsive UI and small JS utilities.', img:'assets/project-1.svg', link:'project1.html', tech:['HTML','CSS','JS']},
    {id:2, title:'Project Two', desc:'Design system prototype and component library samples.', img:'assets/project-2.svg', link:'#', tech:['Design','Prototype']},
    {id:3, title:'Project Three', desc:'CLI tools and small backend helpers.', img:'', link:'#', tech:['Tools']}
  ];
}

function getProjects(){
  try{
    const raw = localStorage.getItem(PROJECTS_KEY);
    if(!raw) return null;
    return JSON.parse(raw);
  }catch(e){
    console.error('Failed to read projects',e);
    return null;
  }
}

function saveProjects(list){
  try{
    localStorage.setItem(PROJECTS_KEY,JSON.stringify(list));
    return true;
  }catch(e){
    console.error('Failed to save projects',e);
    return false;
  }
}

function ensureProjects(){
  let p = getProjects();
  if(!p){
    p = defaultProjects();
    saveProjects(p);
  }
  return p;
}

function renderProjects(){
  const container = document.getElementById('projects-list');
  if(!container) return;
  const projects = ensureProjects();
  container.innerHTML = '';
  projects.forEach(proj=>{
    const card = document.createElement('article');
    card.className = 'card';
    const img = proj.img ? `<img src="${proj.img}" alt="${proj.title} screenshot" class="thumb">` : '';
    const linkStart = proj.link ? `<a class="project-link" href="${proj.link}">` : '';
    const linkEnd = proj.link ? `</a>` : '';
    card.innerHTML = `${linkStart}${img}<h4>${proj.title}</h4>${linkEnd}<p>${proj.desc}</p>${proj.link?`<p><a href="${proj.link}" class="link">View details</a></p>`:''}`;
    container.appendChild(card);
  });
}

// Admin helpers used by admin.html
function addProject(project){
  const projects = ensureProjects();
  project.id = Date.now();
  projects.unshift(project);
  saveProjects(projects);
  renderProjects();
}

function updateProject(id,patch){
  const projects = ensureProjects();
  const idx = projects.findIndex(p=>p.id==id);
  if(idx===-1) return false;
  projects[idx] = {...projects[idx],...patch};
  saveProjects(projects);
  renderProjects();
  return true;
}

function deleteProject(id){
  let projects = ensureProjects();
  projects = projects.filter(p=>p.id!=id);
  saveProjects(projects);
  renderProjects();
}

function exportProjects(){
  const projects = ensureProjects();
  const data = JSON.stringify(projects, null, 2);
  const blob = new Blob([data],{type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'projects.json'; a.click();
  URL.revokeObjectURL(url);
}

function importProjects(json){
  try{
    const parsed = typeof json==='string' ? JSON.parse(json) : json;
    if(Array.isArray(parsed)){
      saveProjects(parsed);
      renderProjects();
      return true;
    }
  }catch(e){console.error('import failed',e)}
  return false;
}

// Initialize rendering on pages with projects
document.addEventListener('DOMContentLoaded', ()=>{
  renderProjects();
});
