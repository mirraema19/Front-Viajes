import { ArrowRight, type LucideIcon } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { buttonClasses, type ButtonSize, type ButtonVariant } from './button-styles'

interface CommonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: LucideIcon
  /** Muestra la flecha → que se desplaza al pasar el mouse */
  arrow?: boolean
  children: ReactNode
}

function Content({ icon: Icon, arrow, children, size }: Omit<CommonProps, 'variant'>) {
  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 24 : 18
  return (
    <>
      {Icon && <Icon size={iconSize} strokeWidth={2.2} aria-hidden />}
      <span>{children}</span>
      {arrow && (
        <ArrowRight
          size={iconSize}
          strokeWidth={2.4}
          aria-hidden
          className="transition-transform duration-200 group-hover:translate-x-1"
        />
      )}
    </>
  )
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>

export function Button({ variant, size, icon, arrow, children, className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...rest}>
      <Content icon={icon} arrow={arrow} size={size}>
        {children}
      </Content>
    </button>
  )
}

type ButtonLinkProps = CommonProps & LinkProps

export function ButtonLink({ variant, size, icon, arrow, children, className, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...rest}>
      <Content icon={icon} arrow={arrow} size={size}>
        {children}
      </Content>
    </Link>
  )
}
