import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, ArrowUp, ArrowDown, Eye, EyeOff } from 'lucide-react';
import { skillsApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';

export function AdminSkillsPage() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [skillForm, setSkillForm] = useState({
    id: null,
    categoryId: '',
    name: '',
    description: '',
    experienceLevel: '',
    isVisible: true,
  });

  const load = () => {
    skillsApi.list(true).then((res) => {
      const data = res.data || [];
      setCategories(data);
      setSkillForm((f) => ({
        ...f,
        categoryId: f.categoryId || data[0]?.id || '',
      }));
    });
  };

  useEffect(() => {
    load();
  }, []);

  const addCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await skillsApi.createCategory({
        name: catName.trim(),
        description: catDesc.trim(),
        order: categories.length + 1,
      });
      setCatName('');
      setCatDesc('');
      toast.success('Category added');
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to add category');
    }
  };

  const saveSkill = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        categoryId: skillForm.categoryId,
        name: skillForm.name.trim(),
        description: skillForm.description.trim(),
        experienceLevel: skillForm.experienceLevel.trim() || null,
        isVisible: skillForm.isVisible,
      };
      if (skillForm.id) {
        await skillsApi.updateSkill(skillForm.id, payload);
        toast.success('Skill updated');
      } else {
        await skillsApi.createSkill(payload);
        toast.success('Skill added');
      }
      setSkillForm((f) => ({
        ...f,
        id: null,
        name: '',
        description: '',
        experienceLevel: '',
        isVisible: true,
      }));
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to save skill');
    }
  };

  const toggleSkillVisibility = async (skill) => {
    await skillsApi.updateSkill(skill.id, { isVisible: !skill.isVisible });
    load();
  };

  const moveSkill = async (cat, idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= cat.skills.length) return;
    const copy = [...cat.skills];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    await skillsApi.reorderSkills(copy.map((s, i) => ({ id: s.id, order: i + 1 })));
    load();
  };

  const deleteSkill = async (id) => {
    if (!window.confirm('Delete this skill?')) return;
    await skillsApi.deleteSkill(id);
    toast.info('Skill deleted');
    load();
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline">
        <p className="eyebrow-label">TECHNICAL STACK</p>
        <h1 className="font-display text-2xl font-bold text-ink mt-1">
          Skills &amp; Categories Management
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={saveSkill} className="arch-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            {skillForm.id ? 'Edit Skill' : 'Add Technical Skill'}
          </h2>
          <select
            value={skillForm.categoryId}
            onChange={(e) => setSkillForm((f) => ({ ...f, categoryId: e.target.value }))}
            className="arch-input"
            required
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Technology Name *"
            value={skillForm.name}
            onChange={(e) => setSkillForm((f) => ({ ...f, name: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Optional context / experience label (no fake %)"
            value={skillForm.experienceLevel}
            onChange={(e) => setSkillForm((f) => ({ ...f, experienceLevel: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Short description (optional)"
            value={skillForm.description}
            onChange={(e) => setSkillForm((f) => ({ ...f, description: e.target.value }))}
            className="arch-input"
          />
          <div className="flex items-center gap-3">
            <button type="submit" className="arch-btn-primary text-xs">
              <Save className="w-4 h-4" />
              <span>{skillForm.id ? 'Update Skill' : 'Add Skill'}</span>
            </button>
            {skillForm.id && (
              <button
                type="button"
                onClick={() =>
                  setSkillForm((f) => ({ ...f, id: null, name: '', description: '', experienceLevel: '' }))
                }
                className="arch-btn-secondary text-xs"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <form onSubmit={addCategory} className="arch-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-ink">Add Skill Category</h2>
          <input
            type="text"
            required
            placeholder="Category Name *"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            className="arch-input"
          />
          <textarea
            rows={3}
            placeholder="Category description..."
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
            className="arch-input"
          />
          <button type="submit" className="arch-btn-secondary text-xs">
            <Plus className="w-4 h-4" /> Create Category
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => (
          <section key={cat.id} className="arch-card p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-hairline">
              <div>
                <h3 className="font-display font-semibold text-ink">{cat.name}</h3>
                <p className="text-xs text-muted">{cat.skills?.length || 0} skills</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await skillsApi.updateCategory(cat.id, { isVisible: !cat.isVisible });
                  load();
                }}
                className="arch-btn-secondary text-xs py-1 px-2.5"
              >
                {cat.isVisible ? 'Visible' : 'Hidden'}
              </button>
            </div>

            {cat.skills?.length > 0 ? (
              <div className="divide-y divide-hairline">
                {cat.skills.map((skill, idx) => (
                  <div key={skill.id} className="py-2 flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <span className={skill.isVisible ? 'font-medium text-ink' : 'text-muted line-through'}>
                        {skill.name}
                      </span>
                      {skill.experienceLevel && (
                        <span className="font-mono text-xs text-muted">({skill.experienceLevel})</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveSkill(cat, idx, -1)} className="p-1 border border-hairline rounded">
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button type="button" onClick={() => moveSkill(cat, idx, 1)} className="p-1 border border-hairline rounded">
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSkillVisibility(skill)}
                        className="p-1 border border-hairline rounded"
                      >
                        {skill.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSkillForm({
                            id: skill.id,
                            categoryId: cat.id,
                            name: skill.name,
                            description: skill.description || '',
                            experienceLevel: skill.experienceLevel || '',
                            isVisible: skill.isVisible,
                          })
                        }
                        className="px-2 py-1 text-xs border border-hairline rounded"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSkill(skill.id)}
                        className="p-1 text-crimson border border-hairline rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted">No skills in this category yet.</p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
