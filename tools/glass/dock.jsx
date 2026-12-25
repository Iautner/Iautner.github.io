import { createRoot } from 'react-dom/client'
import GlassSurface, { GlassLens } from './GlassSurface.jsx'

// Render only the material. The live Jekyll links keep their focus, native
// navigation, and accessibility even when the optional renderer is unavailable.
export function mount(layer) {
  const tabs = [...layer.parentNode.querySelectorAll('a')]
  const current = tabs.findIndex(tab => tab.hasAttribute('aria-current'))
  const root = createRoot(layer)
  root.render(
    <GlassSurface width="100%" height="100%" borderRadius={36}
      tint="auto" tintOpacity={0.7} frost={10} refraction={1} depth={20}
      zoom={1} dispersion={0} shine={1} lightAngle={0} shadow={0.5}
      saturation={1} brightness={1} elasticity={1} followPointer={false}
      intro={false}>
      <div className="lens-slots">
        {tabs.map(tab => <span key={tab.href} />)}
      </div>
      {current >= 0 && <GlassLens value={current} />}
    </GlassSurface>
  )
  return () => root.unmount()
}
