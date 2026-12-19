"use client";

import { Button } from "@/app/components/fints/Button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formSchema = z.object({
  name: z
    .string()
    .min(2, {
      message: "Please enter your name.",
    })
    .max(100, {
      message: "Name is too long.",
    }),

  email: z
    .string()
    .email({
      message: "Please enter a valid email address.",
    }),

  contact: z
    .string()
    .min(7, {
      message: "Please enter a valid phone number.",
    })
    .max(20, {
      message: "Phone number is too long.",
    }),

  message: z
    .string()
    .min(5, {
      message: "Please enter your message.",
    })
    .max(1000, {
      message: "Message is too long.",
    }),
});

const RequestForm = () => {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      contact: "",
      message: "",
    },
  });

  const isLoading = form.formState.isSubmitting;

  async function onSubmit(data) {
    try {
      const response = await axios.post("/api/query", data);

      form.reset();

      toast.success(response.data?.message || "Request submitted successfully.");
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-medium text-muted-foreground">
                Name
              </FormLabel>

              <FormControl>
                <Input
                  {...field}
                  placeholder="Your name"
                  disabled={isLoading}
                  className="h-11 border-border bg-foreground/[0.03] text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/50 focus-visible:ring-primary/20"
                />
              </FormControl>

              <FormMessage className="text-xs text-[#E45A64]" />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-medium text-muted-foreground">
                Email
              </FormLabel>

              <FormControl>
                <Input
                  {...field}
                  type="email"
                  placeholder="you@example.com"
                  disabled={isLoading}
                  className="h-11 border-border bg-foreground/[0.03] text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/50 focus-visible:ring-primary/20"
                />
              </FormControl>

              <FormMessage className="text-xs text-[#E45A64]" />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="contact"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-medium text-muted-foreground">
                Phone number
              </FormLabel>

              <FormControl>
                <Input
                  {...field}
                  type="tel"
                  placeholder="Your phone number"
                  disabled={isLoading}
                  className="h-11 border-border bg-foreground/[0.03] text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/50 focus-visible:ring-primary/20"
                />
              </FormControl>

              <FormMessage className="text-xs text-[#E45A64]" />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-medium text-muted-foreground">
                Message
              </FormLabel>

              <FormControl>
                <Textarea
                  {...field}
                  placeholder="How can we help?"
                  disabled={isLoading}
                  className="min-h-28 resize-none border-border bg-foreground/[0.03] text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/50 focus-visible:ring-primary/20"
                />
              </FormControl>

              <FormMessage className="text-xs text-[#E45A64]" />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          loading={isLoading}
          className="mt-2 w-full"
        >
          {isLoading ? "Sending…" : "Request Callback"}
        </Button>
      </form>
    </Form>
  );
};

export default RequestForm;