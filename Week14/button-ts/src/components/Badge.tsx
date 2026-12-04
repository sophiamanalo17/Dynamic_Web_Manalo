/*
   1. `any` turns off checking for that value. It is worse than it looks
      because it spreads: anything you get from it is also `any`, so one
      annotation stops checking every line that value reaches.

   2. No, button only gets values from our own code, which tsc can check.
      Server data arrives at runtime, after tsc is done, so typing a fetch
      result as `User` is a promise we make for the server. If the server
      sends something else, nothing catches it.
*/

import cx from 'classnames'
import {twMerge} from 'tailwind-merge'

type BadgeVariant = 'neutral' | 'info' | 'success' | 'danger'
type BadgeSize = 'sm' | 'md' | 'lg'

interface BaseBadgeProps extends React.ComponentPropsWithoutRef<'span'> {
  children: React.ReactNode
  variant: BadgeVariant
  size?: BadgeSize
}

/* Why two optional props can't express "icon needs iconLabel":
   each optional prop is its own yes/no, so all four combinations are
   legal, including icon without label. The rule is about how two props
   relate, so the shape has to change: a union of the two allowed shapes
   (both, or neither). `?: never` means "can't pass this". */

type IconProps =
  | {icon: React.ReactNode; iconLabel: string}
  | {icon?: never; iconLabel?: never}

type BadgeProps = BaseBadgeProps & IconProps

const Badge = ({
  children,
  variant,
  size = 'md',
  icon,
  iconLabel,
  className,
  ...otherProps
}: BadgeProps) => {
  const classes = twMerge(
    cx(
      'inline-flex items-center gap-1 rounded-full font-medium',
      {
        'bg-gray-200 text-gray-800': variant === 'neutral',
        'bg-blue-100 text-blue-800': variant === 'info',
        'bg-green-100 text-green-800': variant === 'success',
        'bg-red-100 text-red-700': variant === 'danger',

        'text-xs px-2 py-0.5': size === 'sm',
        'text-sm px-3 py-1': size === 'md',
        'text-base px-4 py-1.5': size === 'lg',
      },
      className
    )
  )

  return (
    <span {...otherProps} className={classes}>
      {icon && (
        <span role="img" aria-label={iconLabel}>
          {icon}
        </span>
      )}
      {children}
    </span>
  )
}

export default Badge
