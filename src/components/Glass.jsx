import { useSpotlight } from './Spotlight.jsx';

/**
 * Liquid Glass surface primitives. MD3 tokens own the tint (set
 * --glass-fill / --glass-fallback in the surface's own CSS); these
 * components only attach the material level and, optionally, the
 * dynamic spotlight. Levels: 1 subtle, 2 standard, 3 premium,
 * 'tonal' for the blur-free edge treatment used in dense grids.
 */
export function GlassSurface({
  as: Tag = 'div',
  level = 2,
  spotlight = false,
  className = '',
  children,
  ...rest
}) {
  const spot = useSpotlight();
  const levelClass = level === 'tonal' ? 'glass-tonal' : `glass-${level}`;
  return (
    <Tag
      className={`${levelClass}${spotlight ? ' spotlight' : ''} ${className}`.trim()}
      {...(spotlight ? spot : null)}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function GlassCard(props) {
  return <GlassSurface as="article" level={2} spotlight {...props} />;
}

export function GlassPanel(props) {
  return <GlassSurface level={1} {...props} />;
}

export function GlassButton({ className = '', children, ...rest }) {
  const spot = useSpotlight();
  return (
    <button type="button" className={`btn btn-glass spotlight ${className}`.trim()} {...spot} {...rest}>
      {children}
    </button>
  );
}
