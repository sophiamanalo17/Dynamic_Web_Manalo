import {GoBell, GoCheck, GoTrash} from 'react-icons/go'
import Button from './components/Button'
import Badge from './components/Badge'

/* 
   Nothing in this file is annotated, and that is normal. A component that
   takes no props needs no types, and TypeScript works the rest out on its
   own.

   The interesting part is what happens when you get something WRONG in
   here. Try the four experiments at the bottom.
    */

const App = () => {
  // No annotation needed anywhere in this file. TypeScript reads the
  // 'Buy now' and concludes, on its own, that label is a string and will
  // always be a string. Inference does most of the work in a React app,
  // which is why typed React has far fewer annotations in it than people
  // expect to see.
  const label = 'Buy now'

  const handleBuy = () => {
    console.log('CLICK!')
  }

  return (
    <div className="mx-auto max-w-xl p-8 flex flex-col gap-3 items-start">
      <h1 className="text-3xl mb-2">Button, in TypeScript</h1>

      {/* variant is optional, so leaving it off is legal and the default
          in Button.tsx fills in 'primary' */}
      <Button onClick={handleBuy}>
        <GoBell />
        {label}
      </Button>

      <Button variant="secondary" rounded>
        Secondary
      </Button>

      <Button variant="danger" onClick={() => console.log('DELETE')}>
        <GoTrash />
        Delete
      </Button>

      <Button variant="warning" outline rounded>
        Are you sure?
      </Button>

      <Button variant="success" outline>
        Success
      </Button>

      {/* disabled is not a prop we declared. It works because our
          interface extends the real button's props. */}
      <Button variant="secondary" disabled>
        Disabled
      </Button>

      <h2 className="text-2xl mt-6 mb-2">Badge</h2>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="neutral">Draft</Badge>

        <Badge variant="info" size="sm" title="Three unread messages">
          3 new
        </Badge>

        <Badge
          variant="success"
          size="lg"
          icon={<GoCheck />}
          iconLabel="Verified"
        >
          Shipped
        </Badge>

         <Badge
          variant="danger"
          className="cursor-pointer uppercase"
          onClick={() => console.log('BADGE')}
        >
          Overdue
        </Badge>
      </div>

      {/* BADGE, USED WRONG (pasted tsc errors; the badges above are the fixes)

          1. <Badge variant="purple">Nope</Badge>
             error TS2322: Type '"purple"' is not assignable to type 'BadgeVariant'.

          2. <Badge varient="info">Nope</Badge>
             error TS2322: Type '{ children: string; varient: string; }' is not assignable to type 'IntrinsicAttributes & BadgeProps'.
               Property 'varient' does not exist on type 'IntrinsicAttributes & BadgeProps'. Did you mean 'variant'?

          3. <Badge variant="info" />
             error TS2322: Type '{ variant: "info"; }' is not assignable to type 'IntrinsicAttributes & BadgeProps'.
               Property 'children' is missing in type '{ variant: "info"; }' but required in type 'BaseBadgeProps'.

          4. <Badge variant="info" onClick="handleClick">Nope</Badge>
             error TS2322: Type 'string' is not assignable to type 'MouseEventHandler<HTMLSpanElement>'.

          Step 6, icon with no label:
             <Badge variant="info" icon={<GoBell />}>Nope</Badge>
             error TS2322: Type '{ children: string; variant: "info"; icon: Element; }' is not assignable to type 'IntrinsicAttributes & BadgeProps'.
               Property 'iconLabel' is missing in type '{ children: string; variant: "info"; icon: Element; }' but required in type '{ icon: ReactNode; iconLabel: string; }'.
      */}

      {/* ----------------------------------------------------------------
          FOUR THINGS TO TRY. Uncomment one at a time and read the error
          BEFORE you fix it. None of these would have been caught in Week 4.

          1. A colour that does not exist:
             <Button variant="purple">Nope</Button>

          2. A typo in a prop name:
             <Button varient="danger">Nope</Button>

          3. A button with no label at all:
             <Button />

          4. A handler that is not a function:
             <Button onClick="handleBuy">Nope</Button>

          5. Inference, with no types written at all. Change label above
             to the number 7, then change {label} to {label.toUpperCase()}.
             The error is about numbers not having toUpperCase, which is
             the actual problem, and nobody ever told TypeScript what
             label was.
          ---------------------------------------------------------------- */}
    </div>
  )
}

export default App
