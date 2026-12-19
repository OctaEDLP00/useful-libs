import type {
  Brand,
  ExclusiveUnion,
  Merge,
  Path,
  PathType,
  Prettify,
  RequireExactlyOne,
  ValueOf,
} from '@useful-libs/types'

console.log('╔════════════════════════════════════════╗')
console.log('║   @useful-libs/types - type utilities   ║')
console.log('╚════════════════════════════════════════╝\n')

// Merge: U wins on conflicting keys.
type Config = Merge<{ port: number; host: string }, { host: 'localhost' }>
const config: Config = { port: 3000, host: 'localhost' }
console.log('  Merge<..., { host: "localhost" }> =>', JSON.stringify(config))

// Prettify flattens intersections for editor tooltips.
type User = {
  id: string
  profile: { name: string; age: number }
}
type FlatUser = Prettify<User>
const user: FlatUser = { id: 'usr_0001', profile: { name: 'Ada', age: 36 } }
console.log('  Prettify<User>                   =>', JSON.stringify(user))

// Brand: nominal typing over primitives (still a string at runtime).
type UserId = Brand<string, 'UserId'>
const userId: UserId = 'usr_0001' as UserId
console.log('  Brand<string, "UserId">          =>', typeof userId, 'at runtime:', userId)

// Path & PathType: dot-separated paths of nested objects.
type UserPath = Path<User>
type Age = PathType<User, 'profile.age'>
const paths: Array<UserPath> = ['id', 'profile', 'profile.name', 'profile.age']
const age: Age = 36
console.log('  Path<User>                       =>', JSON.stringify(paths))
console.log('  PathType<User, "profile.age">    =>', typeof age)

// ValueOf: union of all property values.
const values: Array<ValueOf<{ id: string; retries: number }>> = ['abc', 3]
console.log('  ValueOf<{ id; retries }>          =>', JSON.stringify(values))

// RequireExactlyOne: exactly one of the keys must be present.
type Theme = RequireExactlyOne<{ light?: true; dark?: true }>
const lightTheme: Theme = { light: true }
console.log('  RequireExactlyOne<Theme>         =>', JSON.stringify(lightTheme))

// ExclusiveUnion: each variant allows only its own key.
type Shape = ExclusiveUnion<{
  circle: { radius: number }
  square: { side: number }
}>
const shape: Shape = { circle: { radius: 2 } }
console.log('  ExclusiveUnion<Shape>            =>', JSON.stringify(shape))

// Type-level assertion: fails to compile if Path ever changes.
type PathsMatch = UserPath extends 'id' | 'profile' | 'profile.name' | 'profile.age' ? true : false
const pathsMatch: PathsMatch = true
console.log('  Path union stable                =>', pathsMatch)

console.log('\n  (this package ships types only — nothing else runs)')
