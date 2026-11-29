# Bath Kokka mobile starter

This is the official Expo SDK 58 Router + TypeScript starter inside the Bath Kokka npm workspaces repository. The Home tab displays a public build-plate UI preview and local buffet image. Authentication, cart actions, and business features are not implemented.

## Get started

1. Use Node 22 and install the root lockfile's dependencies from the repository root:

   ```powershell
   cd 'G:\Working Project\Project007-Bath-Kokka'
   npm.cmd ci
   ```

   On a different clone path, change the `cd` command accordingly. Do not create an app-level lockfile.

2. Start Expo Go from the repository root:

   ```powershell
   Remove-Item Env:NODE_TLS_REJECT_UNAUTHORIZED -ErrorAction SilentlyContinue
   npm.cmd run start -w @bath-kokka/mobile -- --go
   ```

In the output, you'll find options to open the app in a

- [Expo Go](https://expo.dev/go) on a compatible Android phone connected to the same local network
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/) if its SDK is installed

Expo Router uses **src/app** as its only route root. The `(customer)` group contains the build-plate preview; `(auth)`, `(kitchen)`, and `(pickup)` are empty. Route groups do not grant access or expose authenticated staff screens. A physical phone must use the PC's LAN IP for future API requests, as shown in `.env.example`.

## Check locally

```powershell
npm.cmd run typecheck -w @bath-kokka/mobile
npm.cmd run lint -w @bath-kokka/mobile
```

The root `check` script also requires the pending web workspace before it can pass.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
