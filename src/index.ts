#!/usr/bin/env node
await agentDetector.detect()
await application.run()

import {agentDetector} from "./agent-detector.ts"
import {application} from "./application.ts"
